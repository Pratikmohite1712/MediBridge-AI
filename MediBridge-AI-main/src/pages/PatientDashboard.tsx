import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import { PageTransition } from "@/components/PageTransition";
import DashboardLayout from "@/components/DashboardLayout";
import { Calendar, AlertTriangle, FileText, Activity } from "lucide-react";
import { api } from "@/services/api";
import CardSkeleton from "@/components/Skeletons";

const PatientDashboard = () => {
  const { user } = useAuth();
  const { t } = useApp();
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [dashData, setDashData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPatientDashboard()
      .then(setDashData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <PageTransition>
          <div className="mb-6"><div className="h-8 w-48 animate-pulse rounded bg-muted" /></div>
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} lines={1} />)}
          </div>
        </PageTransition>
      </DashboardLayout>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stats = (dashData?.stats as any) || { consultations: "12", prescriptions: "8", nextAppointment: "Today", healthScore: "85%" };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const prescriptions = (dashData?.prescriptions as any) || ["Paracetamol 500mg - 3x daily", "Vitamin D - 1x daily", "ORS Solution - As needed"];

  return (
    <DashboardLayout>
      <PageTransition>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold">Welcome, {user?.name} 👋</h1>
          <p className="text-sm text-muted-foreground">{user?.location}</p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Consultations", value: stats.consultations, icon: Activity },
            { label: "Prescriptions", value: stats.prescriptions, icon: FileText },
            { label: "Next Appointment", value: stats.nextAppointment, icon: Calendar },
            { label: "Health Score", value: stats.healthScore, icon: AlertTriangle },
          ].map((s, i) => (
            <motion.div key={i} whileHover={{ y: -2 }} className="health-card p-4">
              <s.icon className="mb-2 h-5 w-5 text-primary" />
              <div className="font-display text-xl font-bold">{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="health-card p-5">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-health-light-blue p-2"><Calendar className="h-4 w-4 text-primary" /></div>
              <h3 className="text-sm font-semibold">{t("dashboard.upcoming")}</h3>
            </div>
            <div className="mt-3">
              <div className="text-sm font-medium">{dashData?.upcomingDoctor || "Dr. Priya Sharma"}</div>
              <div className="text-xs text-muted-foreground">{dashData?.upcomingSpec || "General Medicine • Today 4:00 PM"}</div>
              <button onClick={() => {
                const appId = dashData?.upcoming_appointments?.[0]?.id;
                navigate(appId ? `/video-call/${appId}` : "/appointments");
              }} className="mt-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Join Consultation</button>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="health-card p-5">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-orange-50 p-2"><AlertTriangle className="h-4 w-4 text-health-orange" /></div>
              <h3 className="text-sm font-semibold">{t("dashboard.healthAlerts")}</h3>
            </div>
            <div className="mt-3 space-y-2">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(dashData?.alerts || [{ message: "💊 Take medication at 8:00 PM" }, { message: "🩺 Blood pressure check due" }]).map((a: any, i: number) => (
                <div key={i} className="rounded-lg bg-orange-50 px-3 py-2 text-xs">{a.message}</div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="health-card p-5">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-health-light-green p-2"><FileText className="h-4 w-4 text-secondary" /></div>
              <h3 className="text-sm font-semibold">{t("dashboard.recentPrescriptions")}</h3>
            </div>
            <div className="mt-3 space-y-2">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {prescriptions.map((p: any, i: number) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <div className="h-1.5 w-1.5 rounded-full bg-secondary" />
                  {p}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
};

export default PatientDashboard;
