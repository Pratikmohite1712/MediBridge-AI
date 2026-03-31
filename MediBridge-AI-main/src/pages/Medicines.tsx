import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { PageTransition } from "@/components/PageTransition";
import DashboardLayout from "@/components/DashboardLayout";
import { Search, MapPin, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "@/services/api";
import CardSkeleton from "@/components/Skeletons";

const Medicines = () => {
  const { t } = useApp();
  const [query, setQuery] = useState("Paracetamol");
  const [medicines, setMedicines] = useState<any[]>([]);
  const [demandData, setDemandData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const searchMeds = useCallback(async (name: string) => {
    if (!name.trim()) return;
    setLoading(true);
    const data = await api.searchMedicines(name);
    setMedicines(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    searchMeds(query);
    api.demandPrediction().then(setDemandData);
  }, []);

  return (
    <DashboardLayout>
      <PageTransition>
        <h1 className="mb-6 font-display text-2xl font-bold">{t("medicines.title")}</h1>

        <div className="mb-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchMeds(query)}
              placeholder={t("medicines.search")}
              className="w-full rounded-xl border bg-background py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <button onClick={() => searchMeds(query)} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">Search</button>
        </div>

        <div className="mb-8 space-y-3">
          {loading ? (
            [1, 2, 3].map((i) => <CardSkeleton key={i} lines={1} />)
          ) : (
            medicines.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="health-card flex items-center justify-between p-4">
                <div>
                  <div className="text-sm font-medium">{m.pharmacy_name}</div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {m.distance} km
                  </div>
                </div>
                <div className="text-right">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${m.availability ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {m.availability ? "Available" : "Out of Stock"}
                  </span>
                  <div className="mt-1 text-sm font-semibold">₹{m.price}</div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div className="health-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="font-display text-sm font-semibold">{t("medicines.demand")}</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={demandData}>
              <XAxis dataKey="medicine_name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="current_demand" fill="hsl(200, 80%, 45%)" radius={[4, 4, 0, 0]} name="Current" />
              <Bar dataKey="predicted_demand" fill="hsl(150, 60%, 45%)" radius={[4, 4, 0, 0]} name="Predicted" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
};

export default Medicines;
