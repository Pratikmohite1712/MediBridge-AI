import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import { Heart, Eye, EyeOff, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";

const Login = () => {
  const { login, loading, error } = useAuth();
  const { t } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState<UserRole>("patient");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password, role);
      navigate(role === "doctor" ? "/doctor-dashboard" : "/patient-dashboard");
    } catch (err: any) {
      const errMsg = err?.message || err;
      toast.error(typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="health-card p-6 md:p-8">
            <div className="mb-6 text-center">
              <Heart className="mx-auto mb-2 h-8 w-8 text-primary" fill="currentColor" />
              <h1 className="font-display text-2xl font-bold">{t("login.title")}</h1>
            </div>

            {/* Role tabs */}
            <div className="mb-6 flex rounded-xl bg-muted p-1">
              {(["patient", "doctor"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                    role === r ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  {t(`login.${r}`)}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">{t("login.email")}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">{t("login.password")}</label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border bg-background px-4 py-2.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                    required
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-2.5 text-muted-foreground">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {role === "doctor" && (
                <div>
                  <label className="mb-1 block text-sm font-medium">{t("login.regNumber")}</label>
                  <input
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {t("login.loginBtn")}
              </button>
            </form>

            {error && (
              <p className="mt-3 text-center text-xs text-destructive">
                {typeof error === "string" ? error : JSON.stringify(error)}
              </p>
            )}

            <div className="mt-4 flex items-center justify-between text-sm">
              <button className="text-primary hover:underline">{t("login.forgotPassword")}</button>
              <Link to="/signup" className="text-primary hover:underline">
                {t("login.noAccount")} {t("landing.signup")}
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
