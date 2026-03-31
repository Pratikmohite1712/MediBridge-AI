import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { Video, Brain, Pill, FileText, Heart, Shield } from "lucide-react";
import Navbar from "@/components/Navbar";
import AIChatbot from "@/components/AIChatbot";

const features = [
  { key: "landing.feature1Title", desc: "landing.feature1Desc", icon: Video, color: "bg-health-light-blue text-primary" },
  { key: "landing.feature2Title", desc: "landing.feature2Desc", icon: Brain, color: "bg-health-light-green text-secondary" },
  { key: "landing.feature3Title", desc: "landing.feature3Desc", icon: FileText, color: "bg-health-light-blue text-primary" },
  { key: "landing.feature4Title", desc: "landing.feature4Desc", icon: Pill, color: "bg-health-light-green text-secondary" },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const Landing = () => {
  const { t } = useApp();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="health-hero-bg">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-2xl text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-card/80 px-4 py-1.5 text-sm font-medium text-muted-foreground">
              <Heart className="h-4 w-4 text-destructive" fill="currentColor" />
              Rural TeleHealth System
            </div>
            <h1 className="mb-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">
              <span className="health-gradient-text">{t("landing.title")}</span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground">{t("landing.subtitle")}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/login" className="health-gradient-bg rounded-xl px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:opacity-90 transition-opacity">
                {t("landing.startConsultation")}
              </Link>
              <Link to="/login" className="rounded-xl border bg-card px-6 py-3 text-sm font-semibold text-foreground shadow-sm hover:bg-muted transition-colors">
                {t("landing.aiSymptom")}
              </Link>
              <Link to="/login" className="rounded-xl border bg-card px-6 py-3 text-sm font-semibold text-foreground shadow-sm hover:bg-muted transition-colors">
                {t("landing.findMedicines")}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div key={i} variants={item} className="health-card p-6 text-center" whileHover={{ y: -4 }}>
              <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${f.color}`}>
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-display text-base font-semibold">{t(f.key)}</h3>
              <p className="text-sm text-muted-foreground">{t(f.desc)}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Stats */}
      <section className="border-t bg-muted/30 py-12">
        <div className="container mx-auto grid grid-cols-2 gap-6 px-4 text-center md:grid-cols-4">
          {[
            { num: "10,000+", label: "Patients Served" },
            { num: "500+", label: "Verified Doctors" },
            { num: "50+", label: "Villages Connected" },
            { num: "24/7", label: "Emergency Support" },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <div className="font-display text-2xl font-bold text-primary">{s.num}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section className="container mx-auto px-4 py-12 text-center">
        <div className="mx-auto flex max-w-md items-center justify-center gap-3 rounded-2xl border bg-card p-6">
          <Shield className="h-8 w-8 text-secondary" />
          <div className="text-left">
            <div className="font-display text-sm font-semibold">Verified & Secure</div>
            <div className="text-xs text-muted-foreground">All doctors are verified. Your health data is encrypted and private.</div>
          </div>
        </div>
      </section>

      <AIChatbot />
    </div>
  );
};

export default Landing;
