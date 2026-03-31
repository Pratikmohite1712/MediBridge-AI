export const demoPatients: Array<{ id?: string, name: string, symptoms: string, type: "Video" | "Audio" | "Chat", avatar: string, status?: "pending" | "approved" | "completed", appointment_id?: string }> = [
  { id: "pat-1", name: "Anita Devi", symptoms: "Fever, headache", type: "Video", avatar: "AD", status: "approved", appointment_id: "appt-1" },
  { id: "pat-2", name: "Ramesh Patil", symptoms: "Joint pain", type: "Audio", avatar: "RP", status: "pending", appointment_id: "appt-2" },
  { id: "pat-3", name: "Sunita Kumari", symptoms: "Cough, cold", type: "Chat", avatar: "SK", status: "pending", appointment_id: "appt-5" },
];

export const demoPatientDashboard = {
  stats: { consultations: "12", prescriptions: "8", nextAppointment: "Today", healthScore: "85%" },
  upcomingDoctor: "Dr. Priya Sharma",
  upcomingSpec: "General Medicine • Today 4:00 PM",
  alerts: [
    { message: "💊 Take medication at 8:00 PM", variant: "orange" },
    { message: "🩺 Blood pressure check due", variant: "red" },
  ],
  prescriptions: ["Paracetamol 500mg - 3x daily", "Vitamin D - 1x daily", "ORS Solution - As needed"],
};

export const demoDoctorDashboard = {
  todayAppointments: "8",
  patientsWaiting: "3",
  totalConsultations: "1,247",
};
