import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { PageTransition } from "@/components/PageTransition";
import DashboardLayout from "@/components/DashboardLayout";
import { Phone, Ambulance, MapPin, Navigation, Heart, AlertTriangle } from "lucide-react";
import { api } from "@/services/api";

const cprSteps = ["emergency.cpr1", "emergency.cpr2", "emergency.cpr3", "emergency.cpr4", "emergency.cpr5"];

const Emergency = () => {
  const { t } = useApp();
  const [hospitals, setHospitals] = useState<any[]>([]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
  };

  const fetchNearbyHospitals = async (lat: number, lng: number) => {
    try {
      const data = await api.getNearbyHospitals(lat, lng);
      if (data && data.length > 0) {
        // Map OSM data to our format, adding calculated distance
        const mapped = data.map((item: any) => ({
          place_id: item.place_id,
          hospital_name: item.display_name.split(',')[0],
          display_name: item.display_name,
          lat: item.lat,
          lon: item.lon,
          phone: item.extratags?.phone || item.phone,
          distance: calculateDistance(lat, lng, parseFloat(item.lat), parseFloat(item.lon))
        }));
        setHospitals(mapped.sort((a: any, b: any) => parseFloat(a.distance) - parseFloat(b.distance)));
      } else {
        fallbackHospitals();
      }
    } catch (error) {
      console.error("Failed to fetch hospitals");
      fallbackHospitals();
    }
  };

  const fallbackHospitals = () => {
    api.getEmergencyHospitals().then(setHospitals);
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          fetchNearbyHospitals(latitude, longitude);
        },
        (error) => {
          console.error("Location access denied or failed", error);
          fallbackHospitals();
        }
      );
    } else {
      fallbackHospitals();
    }
  };

  const confirmCall = (phone: string) => {
    if (window.confirm("Do you want to place this emergency call?")) {
      window.location.href = `tel:${phone}`;
    }
  };

  useEffect(() => {
    getUserLocation();
  }, []);

  return (
    <DashboardLayout>
      <PageTransition>
        <h1 className="mb-6 font-display text-2xl font-bold">{t("emergency.title")}</h1>

        <div className="mb-6 grid gap-3 md:grid-cols-3">
          <motion.button onClick={() => confirmCall("108")} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex w-full items-center gap-3 rounded-2xl bg-destructive p-5 text-destructive-foreground shadow-lg">
            <Ambulance className="h-8 w-8" />
            <div className="text-left">
              <div className="font-display text-lg font-bold">{t("emergency.callAmbulance")} (108)</div>
              <div className="text-sm opacity-80">Emergency ambulance service</div>
            </div>
          </motion.button>
          <motion.button onClick={() => confirmCall("+911234567890")} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex w-full items-center gap-3 rounded-2xl bg-health-orange p-5 text-primary-foreground shadow-lg">
            <Phone className="h-6 w-6" />
            <div className="text-left"><div className="font-display text-sm font-bold">{t("emergency.callHospital")}</div></div>
          </motion.button>
          <motion.button onClick={() => confirmCall("+919876543210")} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex w-full items-center gap-3 rounded-2xl bg-secondary p-5 text-secondary-foreground shadow-lg">
            <Phone className="h-6 w-6" />
            <div className="text-left"><div className="font-display text-sm font-bold">{t("emergency.callHealthWorker")}</div></div>
          </motion.button>
        </div>

        <h2 className="mb-3 font-display text-lg font-semibold">{t("emergency.nearbyHospitals")}</h2>
        <div className="mb-8 space-y-3">
          {hospitals.map((h, i) => (
            <motion.div key={h.place_id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="health-card flex items-center justify-between p-4">
              <div className="flex-1 pr-4">
                <div className="text-sm font-medium line-clamp-1">{h.hospital_name || h.display_name}</div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" /> {h.distance} km away</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => window.location.href = `tel:${h.phone || h.phone_number || "108"}`} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground flex items-center shrink-0">
                  <Phone className="inline h-3 w-3 mr-1" /> Call
                </button>
                <button 
                  onClick={() => {
                    const url = h.lat && h.lon 
                      ? `https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}` 
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.hospital_name || h.display_name)}`;
                    window.open(url, '_blank');
                  }} 
                  className="rounded-lg border px-3 py-1.5 text-xs font-medium flex items-center shrink-0"
                >
                  <Navigation className="inline h-3 w-3 mr-1" /> Directions
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        <h2 className="mb-3 font-display text-lg font-semibold">{t("emergency.cprGuide")}</h2>
        <div className="health-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="h-5 w-5 text-destructive" />
            <span className="font-display text-sm font-semibold">Emergency CPR Steps</span>
          </div>
          <div className="space-y-3">
            {cprSteps.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="flex items-start gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground">{i + 1}</div>
                <div className="text-sm font-medium pt-0.5">{t(step)}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
};

export default Emergency;
