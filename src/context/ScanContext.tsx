import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import {
  type Scan,
  type Vulnerability,
  type AgentLog,
} from "@/lib/mock-data";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

interface ScanContextType {
  scans: Scan[];
  vulnerabilities: Vulnerability[];
  agentLogs: AgentLog[];
  startScan: (targetUrl: string) => void;
  scanning: boolean;
  loading: boolean;
}

const ScanContext = createContext<ScanContextType | null>(null);

export function useScanContext() {
  const ctx = useContext(ScanContext);
  if (!ctx) throw new Error("useScanContext must be used within ScanProvider");
  return ctx;
}

// DB row → app types
const mapScan = (r: any): Scan => ({
  id: r.display_id,
  targetUrl: r.target_url,
  status: r.status,
  startedAt: r.started_at,
  completedAt: r.completed_at ?? undefined,
  vulnCount: r.vuln_count,
  riskScore: Number(r.risk_score),
  agentProgress: r.agent_progress,
});

const mapVuln = (r: any): Vulnerability => ({
  id: r.display_id,
  scanId: r.scan_id,
  title: r.title,
  severity: r.severity,
  category: r.category,
  owaspCategory: r.owasp_category,
  riskScore: Number(r.risk_score),
  status: r.status,
  detectedAt: r.detected_at,
  description: r.description,
  evidence: r.evidence,
  recommendation: r.recommendation,
  affectedUrl: r.affected_url,
});

const mapLog = (r: any): AgentLog => ({
  id: r.id,
  agent: r.agent,
  message: r.message,
  timestamp: r.timestamp,
  level: r.level,
  targetUrl: r.target_url ?? undefined,
});

export function ScanProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [scans, setScans] = useState<Scan[]>([]);
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [agentLogs, setAgentLogs] = useState<AgentLog[]>([]);
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load user's data on auth
  useEffect(() => {
    if (!user) {
      setScans([]);
      setVulnerabilities([]);
      setAgentLogs([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      const [scansRes, vulnsRes, logsRes] = await Promise.all([
        supabase
          .from("scans")
          .select("*")
          .eq("user_id", user.id)
          .order("started_at", { ascending: false }),
            
        supabase
          .from("vulnerabilities")
          .select("*")
          .eq("user_id", user.id)
          .order("detected_at", { ascending: false }),
            
        supabase
          .from("agent_logs")
          .select("*")
          .eq("user_id", user.id)
          .order("timestamp", { ascending: true }),
      ]);
      if (cancelled) return;
      if (scansRes.data) setScans(scansRes.data.map(mapScan));
      if (vulnsRes.data) setVulnerabilities(vulnsRes.data.map(mapVuln));
      if (logsRes.data) setAgentLogs(logsRes.data.map(mapLog));
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const startScan = useCallback(async (targetUrl: string) => {
    if (!user) {
      toast.error("You must be signed in to scan.");
      return;
    }

    const now = new Date();
    const displayId = `SCAN-${String(scans.length + 1).padStart(3, "0")}`;

    // Insert running scan
    const { data: scanRow, error: scanErr } = await supabase
      .from("scans")
      .insert({
        user_id: user.id,
        display_id: displayId,
        target_url: targetUrl,
        status: "running",
        started_at: now.toISOString(),
        vuln_count: { critical: 0, high: 0, medium: 0, low: 0, info: 0 },
        risk_score: 0,
        agent_progress: { detection: 30, remediation: 0, reporting: 0 },
      })
      .select()
      .single();

    if (scanErr || !scanRow) {
      toast.error(`Failed to start scan: ${scanErr?.message}`);
      return;
    }

    const scanDbId = scanRow.id;
    setScans(prev => [mapScan(scanRow), ...prev]);
    setScanning(true);

    const pushLog = async (agent: AgentLog["agent"], message: string, level: AgentLog["level"] = "info") => {
      const { data } = await supabase
        .from("agent_logs")
        .insert({
          user_id: user.id,
          scan_id: scanDbId,
          agent,
          message,
          level,
          target_url: targetUrl,
          timestamp: new Date().toISOString(),
        })
        .select()
        .single();
      if (data) setAgentLogs(prev => [...prev, mapLog(data)]);
    };
    const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

    await pushLog("detection", `AI Detection Agent initialized — target: ${targetUrl}`, "info");
    await wait(600);
    await pushLog("detection", `Fingerprinting target & enumerating attack surface...`, "info");
    await wait(800);
    await pushLog("detection", `Probing for OWASP Top 10 vulnerability classes...`, "info");

    try {
      const { data, error } = await supabase.functions.invoke("ai-scan", {
        body: { targetUrl },
      });

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);

      const aiVulnsRaw = (data.vulnerabilities || []).map((v: any, i: number) => ({
        user_id: user.id,
        scan_id: scanDbId,
        display_id: `VULN-${String(vulnerabilities.length + i + 1).padStart(3, "0")}`,
        title: v.title,
        severity: v.severity,
        category: v.category,
        owasp_category: v.owaspCategory,
        risk_score: v.riskScore,
        status: "open",
        detected_at: now.toISOString(),
        description: v.description ?? "",
        evidence: v.evidence ?? "",
        recommendation: v.recommendation ?? "",
        affected_url: targetUrl,
      }));

      let insertedVulns: Vulnerability[] = [];
      if (aiVulnsRaw.length > 0) {
        const { data: vulnRows, error: vulnErr } = await supabase
          .from("vulnerabilities")
          .insert(aiVulnsRaw)
          .select();
        if (vulnErr) throw new Error(vulnErr.message);
        insertedVulns = (vulnRows || []).map(mapVuln);
      }

      const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
      insertedVulns.forEach(v => {
        counts[v.severity.toLowerCase() as keyof typeof counts]++;
      });
      const maxRisk = insertedVulns.length > 0 ? Math.max(...insertedVulns.map(v => v.riskScore)) : 0;

      const completedAt = new Date().toISOString();
      const { data: updatedScan } = await supabase
        .from("scans")
        .update({
          status: "completed",
          completed_at: completedAt,
          vuln_count: counts,
          risk_score: parseFloat(maxRisk.toFixed(1)),
          agent_progress: { detection: 100, remediation: 100, reporting: 100 },
        })
        .eq("id", scanDbId)
        .select()
        .single();

      if (updatedScan) {
        setScans(prev => prev.map(s => s.id === displayId ? mapScan(updatedScan) : s));
      }
      setVulnerabilities(prev => [...insertedVulns, ...prev]);

      await pushLog(
        "detection",
        `Detection complete — ${insertedVulns.length} vulnerabilit${insertedVulns.length === 1 ? "y" : "ies"} identified`,
        insertedVulns.some(v => v.severity === "Critical") ? "error" : "success"
      );
      await wait(700);
      await pushLog("remediation", `Remediation Agent analyzing findings...`, "info");
      await wait(900);
      for (const v of insertedVulns.slice(0, 5)) {
        await pushLog("remediation", `Generated fix for: ${v.title} (${v.severity})`, "success");
        await wait(350);
      }
      await pushLog("remediation", `Remediation Agent completed — ${insertedVulns.length} fix recommendations ready`, "success");
      await wait(600);
      await pushLog("reporting", `Reporting Agent compiling final report...`, "info");
      await wait(700);
      await pushLog("reporting", `Report compiled — scan complete`, "success");

      toast.success(`AI scan complete — ${insertedVulns.length} vulnerabilities found`);
    } catch (err: any) {
      console.error("AI scan failed:", err);
      await supabase
        .from("scans")
        .update({ status: "failed" })
        .eq("id", scanDbId)
        .eq("user_id", user.id);
      setScans(prev => prev.map(s => s.id === displayId ? { ...s, status: "failed" } : s));
      await pushLog("detection", `AI scan failed: ${err.message}`, "error");
      toast.error(`Scan failed: ${err.message}`);
    } finally {
      setScanning(false);
    }
  }, [user, scans.length, vulnerabilities.length]);

  return (
    <ScanContext.Provider value={{ scans, vulnerabilities, agentLogs, startScan, scanning, loading }}>
      {children}
    </ScanContext.Provider>
  );
}
