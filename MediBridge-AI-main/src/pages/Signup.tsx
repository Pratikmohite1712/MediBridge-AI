import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import { Heart, Upload, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";

const Signup = () => {
  const { signup, loading, error } = useAuth();
  const { t } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState<UserRole>("patient");
  const [licenseFile, setLicenseFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    name: "", age: "", phone: "", email: "", location: "",
    password: "", specialization: "", hospital: "", regNumber: "",
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.name || !form.email || !form.password) {
      toast.error("Please fill all required fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      toast.error("Please enter a valid email address (example: name@gmail.com)");
      return;
    }
    
    // Enforce mandatory medical license upload for doctors
    if (role === "doctor" && !licenseFile) {
      toast.error("Medical License upload is required for doctor registration.");
      return;
    }

    try {
      await signup({ ...form, role, password: form.password }, licenseFile || undefined);
      navigate(role === "doctor" ? "/doctor-dashboard" : "/patient-dashboard");
    } catch (err: any) {
      toast.error(err.message || "Signup failed");
    }
  };

  const inputClass = "w-full rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
          <div className="health-card p-6 md:p-8">
            <div className="mb-6 text-center">
              <Heart className="mx-auto mb-2 h-8 w-8 text-primary" fill="currentColor" />
              <h1 className="font-display text-2xl font-bold">{t("signup.title")}</h1>
            </div>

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

            <form onSubmit={handleSubmit} className="space-y-3">
              <div><label className="mb-1 block text-xs font-medium">{t("signup.fullName")}</label><input value={form.name} onChange={set("name")} className={inputClass} required /></div>

              {role === "patient" ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="mb-1 block text-xs font-medium">{t("signup.age")}</label><input value={form.age} onChange={set("age")} className={inputClass} /></div>
                    <div><label className="mb-1 block text-xs font-medium">{t("signup.phone")}</label><input value={form.phone} onChange={set("phone")} className={inputClass} /></div>
                  </div>
                  <div><label className="mb-1 block text-xs font-medium">{t("signup.email")}</label><input type="email" value={form.email} onChange={set("email")} className={inputClass} required /></div>
                  <div><label className="mb-1 block text-xs font-medium">{t("signup.location")}</label><input value={form.location} onChange={set("location")} className={inputClass} /></div>
                </>
              ) : (
                <>
                  <div><label className="mb-1 block text-xs font-medium">{t("signup.specialization")}</label><input value={form.specialization} onChange={set("specialization")} className={inputClass} /></div>
                  <div><label className="mb-1 block text-xs font-medium">{t("signup.hospital")}</label><input value={form.hospital} onChange={set("hospital")} className={inputClass} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="mb-1 block text-xs font-medium">{t("signup.phone")}</label><input value={form.phone} onChange={set("phone")} className={inputClass} /></div>
                    <div><label className="mb-1 block text-xs font-medium">{t("signup.regNumber")}</label><input value={form.regNumber} onChange={set("regNumber")} className={inputClass} required /></div>
                  </div>
                  <div><label className="mb-1 block text-xs font-medium">{t("signup.email")}</label><input type="email" value={form.email} onChange={set("email")} className={inputClass} required /></div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">{t("signup.uploadLicense")}</label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed bg-muted/30 px-4 py-3 text-sm text-muted-foreground hover:bg-muted/50 transition-colors">
                      <Upload className="h-4 w-4" />
                      {licenseFile ? licenseFile.name : "Click to upload"}
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        onChange={(e) => setLicenseFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                </>
              )}

              <div><label className="mb-1 block text-xs font-medium">{t("signup.password")}</label><input type="password" value={form.password} onChange={set("password")} className={inputClass} required /></div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {t("signup.signupBtn")}
              </button>
            </form>

            {error && (
              <p className="text-red-500 text-sm mt-2">
                {error}
              </p>
            )}

            <p className="mt-4 text-center text-sm text-muted-foreground">
              {t("signup.hasAccount")} <Link to="/login" className="text-primary hover:underline">{t("landing.login")}</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;
