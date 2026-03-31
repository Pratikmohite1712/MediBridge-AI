import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { PageTransition } from "@/components/PageTransition";
import DashboardLayout from "@/components/DashboardLayout";
import { Bell, Calendar, Pill, AlertTriangle } from "lucide-react";
import { api } from "@/services/api";
import CardSkeleton from "@/components/Skeletons";

const iconMap: Record<string, any> = {
  appointment: Calendar,
  medicine: Pill,
  alert: AlertTriangle,
};
const colorMap: Record<string, string> = {
  appointment: "text-primary bg-health-light-blue",
  medicine: "text-secondary bg-health-light-green",
  alert: "text-health-orange bg-orange-50",
};

const Notifications = () => {
  const { t } = useApp();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getNotifications()
      .then(setNotifications)
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <PageTransition>
        <h1 className="mb-6 font-display text-2xl font-bold">{t("notifications.title")}</h1>
        <div className="space-y-3">
          {loading ? (
            [1, 2, 3].map((i) => <CardSkeleton key={i} lines={2} />)
          ) : (
            notifications.map((n, i) => {
              const Icon = iconMap[n.type] || Bell;
              const color = colorMap[n.type] || "text-muted-foreground bg-muted";
              return (
                <motion.div key={n.id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="health-card flex items-start gap-3 p-4">
                  <div className={`rounded-lg p-2 ${color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{n.title}</div>
                    <div className="text-xs text-muted-foreground">{n.desc || n.message}</div>
                  </div>
                  <span className="whitespace-nowrap text-xs text-muted-foreground">{n.time || n.date}</span>
                </motion.div>
              );
            })
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
};

export default Notifications;
