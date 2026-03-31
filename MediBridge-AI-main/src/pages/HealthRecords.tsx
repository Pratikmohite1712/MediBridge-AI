import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { PageTransition } from "@/components/PageTransition";
import DashboardLayout from "@/components/DashboardLayout";
import { FileText, Pill, Stethoscope, WifiOff, PlusCircle, Search } from "lucide-react";
import { api } from "@/services/api";
import { TimelineSkeleton } from "@/components/Skeletons";
import { toast } from "sonner";

interface HealthRecordItem {
  id?: string;
  type?: string;
  recordType?: string;
  title?: string;
  description?: string;
  date?: string;
  created_at?: string;
}

const iconMap: Record<string, React.ElementType> = { Consultation: Stethoscope, consultation: Stethoscope, Prescription: Pill, prescription: Pill, Report: FileText, report: FileText };
const colorMap: Record<string, string> = { Consultation: "text-primary bg-health-light-blue", consultation: "text-primary bg-health-light-blue", Prescription: "text-secondary bg-health-light-green", prescription: "text-secondary bg-health-light-green", Report: "text-health-purple bg-purple-50", report: "text-health-purple bg-purple-50" };

const HealthRecords = () => {
  const { t } = useApp();
  const { user } = useAuth();
  const [records, setRecords] = useState<HealthRecordItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Doctor Form State
  const [targetPatientId, setTargetPatientId] = useState("");
  const [newType, setNewType] = useState("Consultation");
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role === "patient") {
      loadRecords(user.id);
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadRecords = async (patientId: string) => {
    setLoading(true);
    try {
      const data = await api.getPatientRecords(patientId);
      setRecords(data as HealthRecordItem[]);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not fetch records");
    } finally {
      setLoading(false);
    }
  };

  const handleFetchDoctor = () => {
    if (targetPatientId.trim()) loadRecords(targetPatientId.trim());
  };

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPatientId || !newTitle || !newDesc) {
      return toast.error("Please fill all fields.");
    }
    setIsSubmitting(true);
    try {
      await api.addHealthRecord({
        patient_id: targetPatientId,
        type: newType,
        title: newTitle,
        description: newDesc,
      });
      toast.success("Health record added successfully!");
      setNewTitle("");
      setNewDesc("");
      loadRecords(targetPatientId);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add record");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <PageTransition>
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-bold">{t("records.title")}</h1>
          <div className="flex items-center gap-2 rounded-full border bg-green-50 px-3 py-1 text-xs font-medium text-green-700 w-fit">
            <WifiOff className="h-3 w-3" />
            {t("records.offlineMode")}
          </div>
        </div>

        {user?.role === "doctor" && (
          <div className="mb-8 p-5 health-card border border-primary/20 space-y-4">
            <h2 className="font-display font-semibold text-primary">Doctor Actions: Update Patient Record</h2>
            <div className="flex gap-2">
               <input type="text" placeholder="Enter Patient ID to view/add records..." value={targetPatientId} onChange={(e) => setTargetPatientId(e.target.value)} className="flex-1 rounded-xl border px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary" />
               <button onClick={handleFetchDoctor} className="rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:opacity-90"><Search className="h-4 w-4 inline mr-2" />Fetch Records</button>
            </div>
            
            <form onSubmit={handleAddRecord} className="flex flex-col gap-3 pt-3 border-t">
               <div className="flex gap-3">
                  <select value={newType} onChange={(e) => setNewType(e.target.value)} className="rounded-xl border px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary bg-background">
                     <option value="Consultation">Consultation</option>
                     <option value="Prescription">Prescription</option>
                     <option value="Report">Report</option>
                  </select>
                  <input type="text" placeholder="Record Title (e.g. Follow-up Checkup)" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required className="flex-1 rounded-xl border px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary" />
               </div>
               <textarea placeholder="Description or details about the record..." value={newDesc} onChange={(e) => setNewDesc(e.target.value)} required rows={3} className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"></textarea>
               <button disabled={isSubmitting || !targetPatientId} type="submit" className="w-full sm:w-auto self-end rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2 justify-center">
                   <PlusCircle className="h-4 w-4" />
                   {isSubmitting ? "Adding..." : "Add Record"}
               </button>
            </form>
          </div>
        )}

        {loading ? (
          <TimelineSkeleton />
        ) : (
          records.length === 0 ? (
             <div className="health-card p-6 text-center">
                 <p className="text-muted-foreground">No health records found.</p>
             </div>
          ) : (
          <div className="relative ml-4 border-l-2 border-border pl-6 space-y-6">
            {records.map((r, i) => {
              const Icon = iconMap[r.type || r.recordType || "Consultation"] || FileText;
              const color = colorMap[r.type || r.recordType || "Consultation"] || "text-muted-foreground bg-muted";
              return (
                <motion.div key={r.id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="relative">
                  <div className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-primary bg-card" />
                  <div className="health-card p-4">
                    <div className="mb-1 flex items-center gap-2">
                      <div className={`rounded-lg p-1.5 ${color}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">{r.type || r.recordType || "Record"}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{new Date(r.date || r.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-sm font-medium">{r.title || r.description}</p>
                    {r.title && r.description && r.title !== r.description && (
                        <p className="text-xs text-muted-foreground mt-2">{r.description}</p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
          )
        )}
      </PageTransition>
    </DashboardLayout>
  );
};

export default HealthRecords;
