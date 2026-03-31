export const demoAppointments: { upcoming: Array<{ id?: string, doctor: string, spec: string, date: string, type: "Video" | "Audio" | "Chat", status?: "pending" | "approved" | "completed" }>, past: Array<{ id?: string, doctor: string, spec: string, date: string, type: "Video" | "Audio" | "Chat", status?: "pending" | "approved" | "completed" }> } = {
  upcoming: [
    { id: "appt-1", doctor: "Dr. Priya Sharma", spec: "General Medicine", date: "Today, 4:00 PM", type: "Video", status: "approved" },
    { id: "appt-2", doctor: "Dr. Anil Patil", spec: "Pediatrics", date: "Tomorrow, 10:00 AM", type: "Audio", status: "pending" },
  ],
  past: [
    { id: "appt-3", doctor: "Dr. Kavita Desai", spec: "Dermatology", date: "Mar 5, 2026", type: "Chat", status: "completed" },
    { id: "appt-4", doctor: "Dr. Rajiv Gupta", spec: "Orthopedics", date: "Feb 28, 2026", type: "Video", status: "completed" },
  ],
};
