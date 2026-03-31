import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { PageTransition } from "@/components/PageTransition";
import DashboardLayout from "@/components/DashboardLayout";
import { Mic, Search, AlertTriangle, Activity, Stethoscope } from "lucide-react";
import { api } from "@/services/api";
import { toast } from "sonner";

const SymptomChecker = () => {
  const { t } = useApp();
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState<null | { illness: string; severity: string; recommendation: string }>(null);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    try {
      const res = await api.analyzeSymptoms(symptoms);
      setResult({
        illness: res.possible_illness,
        severity: res.severity,
        recommendation: res.recommendation,
      });
    } catch (err: unknown) {
      const error = err as Error;
      console.error(error);
      toast.error(error.message || "Analysis failed. Ensure backend is running.");
      setResult({
          illness: "System Offline",
          severity: "Unverified",
          recommendation: "Please ensure the backend server is running to get real AI symptom analysis. Using offline fallback data.",
      });
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice input is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    
    recognition.onstart = () => {
      toast.info("Listening... Speak your symptoms clearly.");
    };
    
    recognition.onresult = (event: { results: { transcript: string }[][] }) => {
      const transcript = event.results[0][0].transcript;
      setSymptoms((prev) => prev ? prev + " " + transcript : transcript);
      toast.success("Voice input added!");
    };
    
    recognition.onerror = () => {
      toast.error("Error recognizing voice.");
    };
    
    recognition.start();
  };

  return (
    <DashboardLayout>
      <PageTransition>
        <div className="mx-auto max-w-2xl">
          <div className="mb-6 text-center">
            <Stethoscope className="mx-auto mb-3 h-10 w-10 text-primary" />
            <h1 className="font-display text-2xl font-bold">{t("symptom.title")}</h1>
            <p className="text-sm text-muted-foreground">Describe your symptoms and get AI-powered health insights</p>
          </div>

          <div className="health-card p-5">
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder={t("symptom.placeholder")}
              rows={4}
              className="w-full resize-none rounded-xl border bg-background p-4 text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
            <div className="mt-3 flex gap-2">
              <button
                onClick={analyze}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                {loading ? "Analyzing..." : t("symptom.analyze")}
              </button>
              <button onClick={startVoiceInput} className="flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted">
                <Mic className="h-4 w-4" />
                {t("symptom.voiceInput")}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-6 space-y-4"
              >
                <div className="health-card p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    <h3 className="font-display text-sm font-semibold">{t("symptom.possibleIllness")}</h3>
                  </div>
                  <p className="text-sm font-medium">{result.illness}</p>
                </div>
                <div className="health-card p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-health-orange" />
                    <h3 className="font-display text-sm font-semibold">{t("symptom.severity")}</h3>
                  </div>
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">{result.severity}</span>
                </div>
                <div className="health-card p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-secondary" />
                    <h3 className="font-display text-sm font-semibold">{t("symptom.recommendation")}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">{result.recommendation}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
};

export default SymptomChecker;
