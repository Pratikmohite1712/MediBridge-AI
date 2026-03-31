import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { PageTransition } from "@/components/PageTransition";
import DashboardLayout from "@/components/DashboardLayout";
import { Video, Phone, MessageCircle, Calendar, Plus, X } from "lucide-react";
import { api } from "@/services/api";
import { subscribeToSync } from "@/services/realtimeSync";
import { AppointmentCardSkeleton } from "@/components/Skeletons";
import { useAuth } from "@/contexts/AuthContext";

interface Appointment {
  id?: string | number;
  doctor?: string;
  patient_name?: string;
  spec?: string;
  date?: string;
  time?: string;
  reason?: string;
  type?: string;
  status?: string;
  appointment_date?: string;
  appointment_time?: string;
  consultation_type?: string;
}

const Appointments = () => {
  const { user } = useAuth();
  const { t, lowBandwidth } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [appointments, setAppointments] = useState<{ upcoming: Appointment[]; past: Appointment[] }>({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);

  // Booking details
  const [showBooking, setShowBooking] = useState(false);
  const [doctorsList, setDoctorsList] = useState<Array<{ id: string | number, name: string, specialization: string }>>([]);
  const [bookingForm, setBookingForm] = useState({ doctorId: "", doctorName: "", spec: "", type: "Video" as "Video" | "Audio" | "Chat", date: "", time: "", reason: "" });
  const [bookingLoading, setBookingLoading] = useState(false);

  const loadData = useCallback(() => {
    const request = user?.role === "doctor" ? api.getDoctorAppointments() : api.getAppointments();
    request
      .then((data: { upcoming: Appointment[], past: Appointment[] }) => setAppointments(data))
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load your appointments.");
      })
      .finally(() => setLoading(false));
  }, [user?.role]);

  useEffect(() => {
    loadData();
    if (user?.role !== "doctor") api.listDoctors().then(setDoctorsList).catch(console.error);
    
    // Fallback broadcast channel for same-browser testing
    const unsubscribe = subscribeToSync((event) => {
      if (event.type === 'APPOINTMENT_APPROVED' || event.type === 'APPOINTMENT_REJECTED' || event.type === 'NEW_APPOINTMENT') {
         if (event.type === 'APPOINTMENT_APPROVED') toast.success("Your appointment has been approved!");
         if (event.type === 'APPOINTMENT_REJECTED') toast.error("Your appointment was rejected.");
         loadData();
      }
    });

    // Real-time WebSocket updates
    let ws: WebSocket;
    if (user?.id) {
       ws = new WebSocket(`ws://localhost:8000/ws/appointments/${user.id}`);
       ws.onmessage = (event) => {
         try {
           const data = JSON.parse(event.data);
           if (data.type === 'APPOINTMENT_APPROVED') toast.success("Your appointment has been approved!");
           if (data.type === 'APPOINTMENT_REJECTED') toast.error("Your appointment was rejected.");
           loadData();
         } catch (e) {
           console.error("WebSocket message parse error", e);
         }
       };
    }

    return () => {
       unsubscribe();
       if (ws) ws.close();
    };
  }, [user?.id, user?.role, loadData]);

  const rawData = tab === "upcoming" ? appointments.upcoming : appointments.past;
  const data = user?.role === "doctor" && tab === "upcoming" 
    ? rawData.filter(a => a.status === "waiting" || a.status === "pending" || a.status === "approved") 
    : rawData;

  const waitingCount = appointments.upcoming.filter(a => a.status === "waiting" || a.status === "pending" || a.status === "approved").length;

  return (
    <DashboardLayout>
      <PageTransition>
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-display text-2xl font-bold">{t("appointments.title")}</h1>
          {user?.role === "doctor" ? (
            <div className="bg-orange-100 text-orange-800 px-4 py-2 rounded-full text-sm font-semibold border border-orange-200 shadow-sm flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
              </span>
              Waiting Room: {waitingCount} {waitingCount === 1 ? 'Patient' : 'Patients'}
            </div>
          ) : (
            <button
               onClick={() => setShowBooking(true)}
               className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm"
             >
               <Plus className="h-4 w-4" /> Book Appointment
            </button>
          )}
        </div>

        <div className="mb-4 flex rounded-xl bg-muted p-1 max-w-xs">
          {(["upcoming", "past"] as const).map((tb) => (
            <button key={tb} onClick={() => setTab(tb)} className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${tab === tb ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              {t(`appointments.${tb}`)}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {loading ? (
            [1, 2].map((i) => <AppointmentCardSkeleton key={i} />)
          ) : data.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-10 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed">
              <p className="mb-2 text-lg font-medium text-foreground">No appointments</p>
              <p className="text-sm">You have no appointments to show here.</p>
            </div>
          ) : (
            data.map((a: Appointment, i: number) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="health-card flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-primary" />
                  <div className="space-y-1">
                    <div className="text-sm font-medium">
                      {user?.role === "doctor" ? `Patient: ${a.patient_name || 'Rahul Sharma'}` : a.doctor}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {user?.role === "doctor" 
                        ? `${a.appointment_date || a.date} ${a.appointment_time || a.time ? `• ${a.appointment_time || a.time}` : ''} • ${a.consultation_type || a.type} Consultation` 
                        : `${a.spec} • ${a.appointment_date || a.date} ${a.appointment_time || a.time ? `• ${a.appointment_time || a.time}` : ''}`}
                    </div>
                    <div className="text-xs font-semibold">
                      {user?.role === "doctor" ? (
                        <>Status: {(a.status === "waiting" || a.status === "pending" || (a.status === "approved" && tab === "upcoming")) ? (
                          <span className="text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">Patient Waiting</span>
                        ) : (
                          <span className="capitalize">{a.status || 'Scheduled'}</span>
                        )}</>
                      ) : (
                        <>Status: {(a.status === "waiting" || a.status === "pending") ? (
                          <span className="text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">Pending Approval</span>
                        ) : (
                          <span className="capitalize">{a.status || 'Scheduled'}</span>
                        )}</>
                      )}
                    </div>
                  </div>
                </div>
                {tab === "upcoming" && (
                  <div className="flex gap-2">
                    {user?.role === "doctor" ? (
                      (a.status === "waiting" || a.status === "pending" || a.status === "approved" || a.status === "scheduled") ? (
                        <>
                          <button onClick={() => navigate(`/video-call/${a.id || i}`)} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
                            <Video className="h-3 w-3" /> Start Video Consultation
                          </button>
                          <button onClick={() => api.rejectAppointment(a.id as string).then(loadData)} className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-200">Reject</button>
                        </>
                      ) : (
                        <span className="text-xs font-medium text-muted-foreground">{a.status}</span>
                      )
                    ) : (
                      <div className="flex gap-2 items-center">
                        {(a.status === "approved" || a.status === "scheduled") && (
                          <>
                            {a.type === "Video" && !lowBandwidth && (
                              <button onClick={() => navigate(`/video-call/${a.id || i}`)} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
                                <Video className="h-3 w-3" /> {t("appointments.joinVideo")}
                              </button>
                            )}
                          {a.type === "Video" && lowBandwidth && (
                            <>
                              <span className="text-[10px] font-medium text-muted-foreground bg-muted px-2 py-1.5 rounded-lg flex items-center gap-1">
                                Video disabled (Low Bandwidth)
                              </span>
                              <button onClick={() => navigate(`/audio-call/${a.id || i}`)} className="flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
                                <Phone className="h-3 w-3" /> Audio
                              </button>
                            </>
                          )}
                          {a.type === "Audio" && (
                            <button onClick={() => navigate(`/audio-call/${a.id || i}`)} className="flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
                              <Phone className="h-3 w-3" /> {t("appointments.joinAudio")}
                            </button>
                          )}
                          {a.type === "Chat" && (
                            <button onClick={() => navigate(`/chat-call/${a.id || i}`)} className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium">
                              <MessageCircle className="h-3 w-3" /> {t("appointments.openChat")}
                            </button>
                          )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      </PageTransition>

      {/* Booking Modal */}
      {showBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="font-semibold">Book Appointment</h2>
              <button onClick={() => setShowBooking(false)} className="text-muted-foreground hover:bg-muted p-1 rounded-full"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-4 space-y-4 text-left">
              <div>
                <label className="text-sm font-medium block mb-1">Select Doctor</label>
                <select 
                  className="w-full border rounded-lg p-2 text-sm bg-background"
                  value={bookingForm.doctorId}
                  onChange={(e) => {
                    const doc = doctorsList.find(d => String(d.id) === e.target.value);
                    if (doc) setBookingForm({...bookingForm, doctorId: String(doc.id), doctorName: doc.name, spec: doc.specialization});
                    else setBookingForm({...bookingForm, doctorId: ""});
                  }}
                >
                  <option value="">Choose a doctor</option>
                  {doctorsList.map(d => <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Date</label>
                  <input type="date" className="w-full border rounded-lg p-2 text-sm bg-background" value={bookingForm.date} onChange={e => setBookingForm({...bookingForm, date: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Time</label>
                  <input type="time" className="w-full border rounded-lg p-2 text-sm bg-background" value={bookingForm.time} onChange={e => setBookingForm({...bookingForm, time: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Consultation Type</label>
                <select className="w-full border rounded-lg p-2 text-sm bg-background" value={bookingForm.type} onChange={e => setBookingForm({...bookingForm, type: e.target.value as "Video"|"Audio"|"Chat"})}>
                  <option value="Video">Video</option>
                  <option value="Audio">Audio</option>
                  <option value="Chat">Chat</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Reason / Symptoms</label>
                <textarea className="w-full border rounded-lg p-2 text-sm bg-background" rows={3} placeholder="Describe your symptoms" value={bookingForm.reason} onChange={e => setBookingForm({...bookingForm, reason: e.target.value})}></textarea>
              </div>
              <button 
                onClick={() => {
                   if (!bookingForm.doctorId || !bookingForm.date || !bookingForm.time) return toast.error("Please fill all required fields");
                   setBookingLoading(true);
                   api.bookAppointment({
                     doctorId: bookingForm.doctorId,
                     doctorName: bookingForm.doctorName,
                     spec: bookingForm.spec,
                     patientName: user?.name || "Self",
                     symptoms: bookingForm.reason,
                     type: bookingForm.type,
                     date: bookingForm.date,
                     time: bookingForm.time
                   }).then(() => {
                     toast.success("Appointment booked successfully");
                     setShowBooking(false);
                     setBookingForm({ doctorId: "", doctorName: "", spec: "", type: "Video", date: "", time: "", reason: "" });
                     loadData();
                   }).catch((err) => {
                     toast.error(err.message || "Booking failed");
                   }).finally(() => {
                     setBookingLoading(false);
                   });
                }}
                disabled={bookingLoading}
                className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-medium hover:bg-primary/90 mt-2 transition-colors disabled:opacity-50"
              >
                {bookingLoading ? "Booking..." : "Confirm Booking"}
              </button>
            </div>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
};

export default Appointments;
