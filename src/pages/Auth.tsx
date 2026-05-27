// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { supabase } from "@/integrations/supabase/client";
// import {
//   Shield,
//   LogIn,
//   UserPlus,
//   ArrowRight,
//   Lock,
//   Mail,
//   User,
//   Eye,
//   EyeOff,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { toast } from "@/components/ui/sonner";

// export default function Auth() {
//   const [isLogin, setIsLogin] = useState(true);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [username, setUsername] = useState("");
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       if (isLogin) {
//         const { error } = await supabase.auth.signInWithPassword({
//           email,
//           password,
//         });

//         if (error) throw error;

//         toast.success("Welcome back to Cyberion");
//         navigate("/");
//       } else {
//         const { error } = await supabase.auth.signUp({
//           email,
//           password,
//           options: { data: { username } },
//         });

//         if (error) throw error;

//         toast.success("Account created! Check your email to verify.");
//       }
//     } catch (error: any) {
//       toast.error(error.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const switchMode = () => {
//     setIsLogin(!isLogin);
//     setUsername("");
//     setShowPassword(false);
//   };

//   return (
//     <div className="min-h-screen bg-background cyber-grid flex items-center justify-center p-4 relative overflow-hidden">
//       <div className="absolute top-1/4 -left-32 w-64 h-64 rounded-full bg-primary/5 blur-[100px] pointer-events-none" />
//       <div className="absolute bottom-1/4 -right-32 w-64 h-64 rounded-full bg-accent/5 blur-[100px] pointer-events-none" />

//       <div className="w-full max-w-sm space-y-8 relative z-10">
//         <div className="text-center space-y-3">
//           <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl border border-primary/20 bg-primary/5 glow-primary relative">
//             <Shield className="h-7 w-7 text-primary" />
//             <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-success animate-pulse-glow" />
//           </div>

//           <h1 className="font-mono text-2xl font-bold tracking-wider text-primary">
//             CYBERION
//           </h1>

//           <p className="text-xs text-muted-foreground font-mono tracking-widest">
//             {isLogin ? "// AUTHENTICATE TO CONTINUE" : "// REGISTER NEW OPERATIVE"}
//           </p>
//         </div>

//         <div className="rounded-xl border border-border bg-card/60 backdrop-blur-md p-6 space-y-5 glow-primary">
//           <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground border-b border-border pb-3">
//             <span className="flex items-center gap-1.5">
//               <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary" />
//               SECURE CONNECTION
//             </span>
//             <span>AES-256</span>
//           </div>

//           <form onSubmit={handleSubmit} className="space-y-3">
//             {!isLogin && (
//               <div className="relative">
//                 <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                 <Input
//                   type="text"
//                   placeholder="Username"
//                   value={username}
//                   onChange={(e) => setUsername(e.target.value)}
//                   required
//                   minLength={3}
//                   className="bg-background/50 border-border font-mono text-sm pl-10"
//                 />
//               </div>
//             )}

//             <div className="relative">
//               <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//               <Input
//                 type="email"
//                 placeholder="Email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 required
//                 className="bg-background/50 border-border font-mono text-sm pl-10"
//               />
//             </div>

//             <div className="relative">
//               <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//               <Input
//                 type={showPassword ? "text" : "password"}
//                 placeholder="Password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 required
//                 minLength={6}
//                 className="bg-background/50 border-border font-mono text-sm pl-10 pr-10"
//               />

//               <button
//                 type="button"
//                 onClick={() => setShowPassword(!showPassword)}
//                 className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
//                 aria-label={showPassword ? "Hide password" : "Show password"}
//               >
//                 {showPassword ? (
//                   <EyeOff className="h-4 w-4" />
//                 ) : (
//                   <Eye className="h-4 w-4" />
//                 )}
//               </button>
//             </div>

//             <Button
//               type="submit"
//               disabled={loading}
//               className="w-full font-mono text-sm tracking-wide mt-2"
//             >
//               {loading ? (
//                 "PROCESSING..."
//               ) : isLogin ? (
//                 <>
//                   <LogIn className="h-4 w-4" />
//                   SIGN IN
//                 </>
//               ) : (
//                 <>
//                   <UserPlus className="h-4 w-4" />
//                   CREATE ACCOUNT
//                 </>
//               )}
//             </Button>
//           </form>
//         </div>

//         <div className="text-center">
//           <button
//             onClick={switchMode}
//             className="text-xs text-muted-foreground hover:text-primary transition-colors font-mono inline-flex items-center gap-1"
//           >
//             {isLogin
//               ? "New to Cyberion? Create account"
//               : "Already have an account? Sign in"}
//             <ArrowRight className="h-3 w-3" />
//           </button>
//         </div>

//         <p className="text-center text-[10px] text-muted-foreground/50 font-mono">
//           CYBERION v2.0 — AUTHORIZED PERSONNEL ONLY
//         </p>
//       </div>
//     </div>
//   );
// }

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  Shield,
  LogIn,
  UserPlus,
  ArrowRight,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleForgotPassword = async () => {
    if (!email) {
      toast.error("Please enter your email first.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Password reset link sent to your email.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        toast.success("Welcome back to Cyberion");
        navigate("/");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username } },
        });

        if (error) throw error;

        toast.success("Account created! Check your email to verify.");
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setUsername("");
    setShowPassword(false);
  };

  return (
    <div className="min-h-screen bg-background cyber-grid flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-32 w-64 h-64 rounded-full bg-primary/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-64 h-64 rounded-full bg-accent/5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-sm space-y-8 relative z-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl border border-primary/20 bg-primary/5 glow-primary relative">
            <Shield className="h-7 w-7 text-primary" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-success animate-pulse-glow" />
          </div>

          <h1 className="font-mono text-2xl font-bold tracking-wider text-primary">
            CYBERION
          </h1>

          <p className="text-xs text-muted-foreground font-mono tracking-widest">
            {isLogin ? "// AUTHENTICATE TO CONTINUE" : "// REGISTER NEW OPERATIVE"}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card/60 backdrop-blur-md p-6 space-y-5 glow-primary">
          <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground border-b border-border pb-3">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary" />
              SECURE CONNECTION
            </span>
            <span>AES-256</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  minLength={3}
                  className="bg-background/50 border-border font-mono text-sm pl-10"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background/50 border-border font-mono text-sm pl-10"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-background/50 border-border font-mono text-sm pl-10 pr-10"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {isLogin && (
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-muted-foreground hover:text-primary transition-colors font-mono"
              >
                Forgot password?
              </button>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full font-mono text-sm tracking-wide mt-2"
            >
              {loading ? (
                "PROCESSING..."
              ) : isLogin ? (
                <>
                  <LogIn className="h-4 w-4" />
                  SIGN IN
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  CREATE ACCOUNT
                </>
              )}
            </Button>
          </form>
        </div>

        <div className="text-center">
          <button
            onClick={switchMode}
            className="text-xs text-muted-foreground hover:text-primary transition-colors font-mono inline-flex items-center gap-1"
          >
            {isLogin
              ? "New to Cyberion? Create account"
              : "Already have an account? Sign in"}
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <p className="text-center text-[10px] text-muted-foreground/50 font-mono">
          CYBERION v2.0 — AUTHORIZED PERSONNEL ONLY
        </p>
      </div>
    </div>
  );
}