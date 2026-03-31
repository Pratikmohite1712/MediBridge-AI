import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import { PageTransition } from "@/components/PageTransition";
import DashboardLayout from "@/components/DashboardLayout";
import { Calendar, Users, BarChart3, FileText, Video, Phone, MessageCircle, BadgeCheck } from "lucide-react";
import { api } from "@/services/api";
import { subscribeToSync } from "@/services/realtimeSync";
import CardSkeleton from "@/components/Skeletons";
import { toast } from "sonner";

const DoctorDashboard = () => {
  const { user } = useAuth();
  const { t } = useApp();
  const navigate = useNavigate();
  const [dashData, setDashData] = useState<any>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    Promise.all([api.getDoctorDashboard(), api.getPatientsWaiting()])
      .then(([dash, pts]) => { setDashData(dash); setPatients(pts); })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToSync((event) => {
      if (event.type === 'NEW_APPOINTMENT' || event.type === 'APPOINTMENT_APPROVED' || event.type === 'APPOINTMENT_REJECTED') {
        if (event.type === 'NEW_APPOINTMENT') {
          toast.info("A new appointment has been requested.");
        }
        api.getPatientsWaiting().then(pts => setPatients(pts));
      }
    });
    return unsubscribe;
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

  const stats = [
    { label: t("dashboard.todayAppt"), value: dashData?.todayAppointments || "8", icon: Calendar, color: "text-primary" },
    { label: t("dashboard.patientsWaiting"), value: dashData?.patientsWaiting || "3", icon: Users, color: "text-health-orange" },
    { label: t("dashboard.totalConsultations"), value: dashData?.totalConsultations || "1,247", icon: BarChart3, color: "text-secondary" },
    { label: t("dashboard.quickPrescription"), value: "→", icon: FileText, color: "text-health-purple" },
  ];

  return (
    <DashboardLayout>
      <PageTransition>
        <div className="mb-6 flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold">{user?.name}</h1>
              {user?.verified && <BadgeCheck className="h-5 w-5 text-primary" />}
            </div>
            <p className="text-sm text-muted-foreground">{user?.specialization} • {user?.regNumber}</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div key={i} whileHover={{ y: -2 }} className="health-card cursor-pointer p-4">
              <s.icon className={`mb-2 h-5 w-5 ${s.color}`} />
              <div className="font-display text-xl font-bold">{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <h2 className="mb-3 font-display text-lg font-semibold">{t("dashboard.patientsWaiting")}</h2>
        <div className="space-y-3">
          {patients.length === 0 ? (
            <div className="health-card p-6 text-center text-muted-foreground text-sm">
                No patients waiting at the moment.
            </div>
          ) : (
            patients.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="health-card flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{p.avatar}</div>
                  <div>
                    <div className="text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.symptoms}</div>
                  </div>
                </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      p.type === "Video" ? "bg-health-light-blue text-primary" :
                      p.type === "Audio" ? "bg-health-light-green text-secondary" :
                      "bg-muted text-muted-foreground"
                    }`}>
                      {p.type === "Video" ? <Video className="inline h-3 w-3 mr-1" /> :
                       p.type === "Audio" ? <Phone className="inline h-3 w-3 mr-1" /> :
                       <MessageCircle className="inline h-3 w-3 mr-1" />}
                      {p.type}
                    </span>
                    {p.status === "pending" ? (
                      <div className="flex gap-2">
                        <button onClick={() => {
                          api.approveAppointment(p.appointment_id).then(() => {
                              toast.success("Appointment approved");
                              api.getPatientsWaiting().then(setPatients);
                          }).catch(e => toast.error("Failed to approve"));
                        }} className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700">Approve</button>
                        <button onClick={() => {
                          api.rejectAppointment(p.appointment_id).then(() => {
                              toast.error("Appointment rejected");
                              api.getPatientsWaiting().then(setPatients);
                          }).catch(e => toast.error("Failed to reject"));
                        }} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700">Reject</button>
                      </div>
                    ) : (
                      <button onClick={() => {
                            api.startConsultation(p.appointment_id).catch(e => console.error(e));
                            if (p.type === "Video" || p.type === "video") navigate(`/video-call/${p.appointment_id || p.name}`);
                            else if (p.type === "Audio" || p.type === "audio") navigate(`/audio-call/${p.appointment_id || p.name}`);
                            else navigate(`/chat-call/${p.appointment_id || p.name}`);
                      }} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">Start</button>
                    )}
                  </div>
              </motion.div>
            ))
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
