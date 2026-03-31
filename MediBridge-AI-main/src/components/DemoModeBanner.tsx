import { motion } from "framer-motion";
import { WifiOff } from "lucide-react";

const DemoModeBanner = () => (
  <motion.div
    initial={{ y: -40, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    className="sticky top-0 z-[60] flex items-center justify-center gap-2 bg-amber-500 px-4 py-1.5 text-xs font-semibold text-white"
  >
    <WifiOff className="h-3.5 w-3.5" />
    Demo Mode – Backend Unavailable
  </motion.div>
);

export default DemoModeBanner;
