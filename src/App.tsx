// import { Toaster } from "@/components/ui/toaster";
// import { Toaster as Sonner } from "@/components/ui/sonner";
// import { TooltipProvider } from "@/components/ui/tooltip";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import { ScanProvider } from "@/context/ScanContext";
// import { AuthProvider, useAuth } from "@/context/AuthContext";
// import Layout from "@/components/Layout";
// import Index from "./pages/Index";
// import Scans from "./pages/Scans";
// import Vulnerabilities from "./pages/Vulnerabilities";
// import Reports from "./pages/Reports";
// import AgentLogs from "./pages/AgentLogs";
// import Auth from "./pages/Auth";
// import NotFound from "./pages/NotFound";

// const queryClient = new QueryClient();

// function ProtectedRoutes() {
//   const { user, loading } = useAuth();

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center">
//         <p className="text-muted-foreground font-mono text-sm animate-pulse">INITIALIZING...</p>
//       </div>
//     );
//   }

//   if (!user) return <Navigate to="/auth" replace />;

//   return (
//     <ScanProvider>
//       <Layout>
//         <Routes>
//           <Route path="/" element={<Index />} />
//           <Route path="/scans" element={<Scans />} />
//           <Route path="/vulnerabilities" element={<Vulnerabilities />} />
//           <Route path="/reports" element={<Reports />} />
//           <Route path="/logs" element={<AgentLogs />} />
//           <Route path="*" element={<NotFound />} />
//         </Routes>
//       </Layout>
//     </ScanProvider>
//   );
// }

// const App = () => (
//   <QueryClientProvider client={queryClient}>
//     <TooltipProvider>
//       <Toaster />
//       <Sonner />
//       <BrowserRouter>
//         <AuthProvider>
//           <Routes>
//             <Route path="/auth" element={<AuthPage />} />
//             <Route path="/*" element={<ProtectedRoutes />} />
//           </Routes>
//         </AuthProvider>
//       </BrowserRouter>
//     </TooltipProvider>
//   </QueryClientProvider>
// );

// function AuthPage() {
//   const { user, loading } = useAuth();
//   if (loading) return null;
//   if (user) return <Navigate to="/" replace />;
//   return <Auth />;
// }

// export default App;

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ScanProvider } from "@/context/ScanContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import Index from "./pages/Index";
import Scans from "./pages/Scans";
import Vulnerabilities from "./pages/Vulnerabilities";
import Reports from "./pages/Reports";
import AgentLogs from "./pages/AgentLogs";
import Auth from "./pages/Auth";
import ResetPassword from "@/pages/ResetPassword";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground font-mono text-sm animate-pulse">
          INITIALIZING...
        </p>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  return (
    <ScanProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/scans" element={<Scans />} />
          <Route path="/vulnerabilities" element={<Vulnerabilities />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/logs" element={<AgentLogs />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </ScanProvider>
  );
}

function AuthPage() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <Navigate to="/" replace />;

  return <Auth />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/*" element={<ProtectedRoutes />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;