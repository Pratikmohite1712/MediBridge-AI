import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { AppProvider } from "@/contexts/AppContext";
import { DemoModeProvider, useDemoMode } from "@/contexts/DemoModeContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import SymptomChecker from "./pages/SymptomChecker";
import Appointments from "./pages/Appointments";
import HealthRecords from "./pages/HealthRecords";
import Medicines from "./pages/Medicines";
import Emergency from "./pages/Emergency";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";
import VideoCall from "./components/call/VideoCall";
import AudioCall from "./components/call/AudioCall";
import ChatCall from "./components/call/ChatCall";

const queryClient = new QueryClient();

const AppShell = () => {
  const { isDemoMode } = useDemoMode();

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/patient-dashboard" element={<PatientDashboard />} />
          <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
          <Route path="/symptom-checker" element={<SymptomChecker />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/health-records" element={<HealthRecords />} />
          <Route path="/medicines" element={<Medicines />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/video-call/:appointmentId" element={<VideoCall />} />
          <Route path="/audio-call/:appointmentId" element={<AudioCall />} />
          <Route path="/chat-call/:appointmentId" element={<ChatCall />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <DemoModeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <AppShell />
          </TooltipProvider>
        </AuthProvider>
      </DemoModeProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;
