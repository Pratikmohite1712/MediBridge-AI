import { demoDoctors } from "@/demo-data/demoDoctors";
import { demoAppointments } from "@/demo-data/demoAppointments";
import { demoMedicines, demoDemandPrediction } from "@/demo-data/demoMedicines";
import { demoNotifications } from "@/demo-data/demoNotifications";
import { demoPatients, demoPatientDashboard, demoDoctorDashboard } from "@/demo-data/demoPatients";
import { demoRecords } from "@/demo-data/demoRecords";
import { publishSync } from "./realtimeSync";
import axios from "axios";

const getMergedAppointments = () => {
  try {
    const local = localStorage.getItem("demoAppts");
    if (local) return JSON.parse(local);
  } catch(e) {}
  return demoAppointments;
};

const getMergedPatients = () => {
  try {
    const local = localStorage.getItem("demoPatients");
    if (local) return JSON.parse(local);
  } catch(e) {}
  return demoPatients;
};

const getMergedDoctors = () => {
  try {
    const local = localStorage.getItem("demoDocsList");
    if (local) return JSON.parse(local);
  } catch(e) {}
  return demoDoctors;
};

const saveAppointments = (data: any) => localStorage.setItem("demoAppts", JSON.stringify(data));
const savePatients = (data: any) => localStorage.setItem("demoPatients", JSON.stringify(data));
const saveDoctors = (data: any) => localStorage.setItem("demoDocsList", JSON.stringify(data));

import { Capacitor } from "@capacitor/core";

// 10.0.2.2 is the special alias to your host loopback interface for the default Android Emulator.
// If you test on a physical device, replace 10.0.2.2 with your computer's local Wi-Fi IP (e.g., 192.168.1.x)
const API_BASE = Capacitor.getPlatform() === 'android' ? "http://10.0.2.2:8000" : "http://localhost:8000";

type FallbackActivator = (() => void) | null;
let _activateDemoMode: FallbackActivator = null;
let _isForceDemoMode = false;

export function setDemoModeActivator(fn: FallbackActivator) {
  _activateDemoMode = fn;
}

export function setForceDemoFlag(val: boolean) {
  _isForceDemoMode = val;
}

function triggerDemoMode() {
  console.warn("Backend unavailable. Using demo data.");
  _activateDemoMode?.();
}

class ApiService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem("medibridge_token");
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) localStorage.setItem("medibridge_token", token);
    else localStorage.removeItem("medibridge_token");
  }

  getToken() {
    return this.token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    if (_isForceDemoMode) throw new Error("Force demo mode");

    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string> || {}),
    };

    if (this.token) headers["Authorization"] = `Bearer ${this.token}`;
    if (options.body && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const res = await fetch(`${API_BASE}${path}`, { ...options, headers, signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: "Request failed" }));
        throw new Error(error.detail || `HTTP ${res.status}`);
      }
      return res.json();
    } catch (err) {
      clearTimeout(timeout);
      throw err;
    }
  }

  private async withFallback<T>(apiCall: () => Promise<T>, fallbackData: T): Promise<T> {
    try {
      return await apiCall();
    } catch (err: any) {
      if (_isForceDemoMode || err.message === "Failed to fetch" || err.message === "Force demo mode" || err.message === "Network Error" || err.message.includes("HTTP ") || err.message === "Invalid token") {
        if (!_isForceDemoMode) triggerDemoMode();
        return fallbackData;
      }
      throw err;
    }
  }

  // Auth
  async loginUser(email: string, password: string, role: string) {
    return this.withFallback(
      async () => {
        try {
          const res = await axios.post(`${API_BASE}/auth/login`, { email, password, role });
          return res.data;
        } catch (error: any) {
          // If no response, it's a network error — let withFallback handle it (triggers demo mode)
          if (!error.response) throw error;
          const message = error?.response?.data?.detail?.[0]?.msg || 
                          (typeof error?.response?.data?.detail === 'string' ? error.response.data.detail : "Login failed. Please try again.");
          throw new Error(message);
        }
      },
      { access_token: "demo-token", role, user_id: "demo-1", name: role === "doctor" ? "Dr. Rajesh Kumar" : "Anita Devi" }
    );
  }

  async signupPatient(data: { name: string; email: string; password: string; phone?: string; age?: number; village?: string }) {
    return this.withFallback(
      async () => {
        try {
          const res = await axios.post(`${API_BASE}/auth/signup/patient`, data);
          return res.data;
        } catch (error: any) {
          // If no response, it's a network error — let withFallback handle it (triggers demo mode)
          if (!error.response) throw error;
          const message = error?.response?.data?.detail?.[0]?.msg || 
                          (typeof error?.response?.data?.detail === 'string' ? error.response.data.detail : "Signup failed. Please try again.");
          throw new Error(message);
        }
      },
      { access_token: "demo-token", role: "patient", user_id: "demo-1", name: data.name }
    );
  }

  async signupDoctor(data: FormData) {
    try {
      const res = await axios.post(`${API_BASE}/auth/signup/doctor`, data);
      return res.data;
    } catch (error: any) {
      if (_isForceDemoMode || error.message === "Network Error") {
        if (!_isForceDemoMode) triggerDemoMode();
        const docs = getMergedDoctors();
        docs.push({
          id: "d-" + Date.now(),
          name: data.get("name") as string || "Doctor",
          specialization: data.get("specialization") as string || "General Medicine",
          years_experience: Number(data.get("experience_years")) || 5,
          fee: Number(data.get("consultation_fee")) || 300,
          registration_number: data.get("registration_number") as string || "MH-99999",
          verified: true,
          status: "available"
        });
        saveDoctors(docs);
        return { access_token: "demo-token", role: "doctor", user_id: "demo-1", name: data.get("name") as string || "Doctor" };
      }
      
      const message = error?.response?.data?.detail?.[0]?.msg || 
                      (typeof error?.response?.data?.detail === 'string' ? error.response.data.detail : "Signup failed. Please try again.");
      throw new Error(message);
    }
  }

  // AI
  async analyzeSymptoms(symptoms: string) {
    return this.withFallback(
      () => this.request<{ possible_illness: string; severity: string; recommendation: string }>("/ai/symptom-checker", {
        method: "POST", body: JSON.stringify({ symptoms }),
      }),
      { possible_illness: "Common Cold / Upper Respiratory Infection", severity: "mild", recommendation: "Rest, drink warm fluids, take Paracetamol for fever. If symptoms persist for more than 5 days, consult a doctor." }
    );
  }

  async aiChat(question: string) {
    return this.withFallback(
      () => this.request<{ response: string }>("/ai/chat", { method: "POST", body: JSON.stringify({ question }) }),
      { response: "Thank you for your question. Based on your query, I recommend consulting with a healthcare professional. Please book an appointment to connect with a specialist." }
    );
  }

  // Doctors
  async listDoctors() {
    return this.withFallback(
      async () => {
        const backendDocs = await this.request<typeof demoDoctors>("/doctors/");
        const localDocs = getMergedDoctors();
        // Include offline doctors that are not strictly present in the backend docs
        const localOnlyDocs = localDocs.filter(ld => !backendDocs.find((bd: any) => bd.name === ld.name || bd.id === ld.id));
        return [...localOnlyDocs, ...backendDocs];
      }, 
      getMergedDoctors()
    );
  }

  // Medicines
  async searchMedicines(name: string) {
    return this.withFallback(
      () => this.request<typeof demoMedicines>(`/medicines/search?name=${encodeURIComponent(name)}`),
      demoMedicines
    );
  }

  async demandPrediction() {
    return this.withFallback(
      () => this.request<typeof demoDemandPrediction>("/medicines/demand-prediction"),
      demoDemandPrediction
    );
  }

  async startConsultation(appointmentId: string) {
    return this.withFallback(
      () => this.request<{ message: string; type: string; appointment_id: string }>(`/appointments/start-consultation/${appointmentId}`, { method: "POST" }).catch(() => ({ message: "Demo Started", type: "Video", appointment_id: appointmentId })),
      { message: "Demo Started", type: "Video", appointment_id: appointmentId }
    );
  }

  // Appointments
  async getAppointments() {
    return this.withFallback(
      async () => {
        const upcoming = await this.request<unknown[]>("/appointments/upcoming").catch(() => []);
        const past = await this.request<unknown[]>("/appointments/history").catch(() => []);
        if (upcoming.length === 0 && past.length === 0) {
          throw new Error("Force demo mode");
        }
        return { upcoming, past };
      },
      getMergedAppointments()
    );
  }

  async getDoctorAppointments() {
    return this.withFallback(
      async () => {
        const res = await this.request<{ upcoming: any[], past: any[] }>("/doctor/appointments").catch(() => ({ upcoming: [], past: [] }));
        if (res.upcoming.length === 0 && res.past.length === 0) {
          throw new Error("Force demo mode");
        }
        return res;
      },
      (() => {
        const mock = getMergedAppointments();
        const demoPatients = ["Rahul Sharma", "Anita Patel", "Sunil Kumar", "Priya Singh"];
        return {
          upcoming: mock.upcoming.map((a: any, i: number) => ({ ...a, patient_name: demoPatients[i % demoPatients.length], status: "waiting" })),
          past: mock.past.map((a: any, i: number) => ({ ...a, patient_name: demoPatients[(i+2) % demoPatients.length], status: "completed" }))
        };
      })()
    );
  }

  async bookAppointment(data: { doctorId?: string; doctorName: string; spec: string; patientName: string; symptoms: string; type: "video" | "audio" | "chat" | "Video" | "Audio" | "Chat"; date: string; time?: string }) {
    if (!data.doctorId) throw new Error("Doctor ID is required to book an appointment");
    const dt = new Date(`${data.date}T${data.time || '00:00'}:00`);

    try {
        const res = await this.request<{ message: string; id: string }>("/appointments/book", {
          method: "POST",
          body: JSON.stringify({
            doctor_id: data.doctorId,
            appointment_time: dt.toISOString(),
            consultation_type: data.type.toLowerCase(),
            symptoms: data.symptoms
          })
        });
        publishSync({ type: 'NEW_APPOINTMENT' });
        return res;
    } catch (err: any) {
        if (_isForceDemoMode || err.message === "Failed to fetch" || err.message === "Force demo mode" || err.message.includes("HTTP ") || err.message === "Invalid token") {
            if (!_isForceDemoMode) triggerDemoMode();
            const formattedType = (data.type.charAt(0).toUpperCase() + data.type.slice(1).toLowerCase()) as "Video" | "Audio" | "Chat";
            const appts = getMergedAppointments();
            const newId = "appt-" + Date.now();
            appts.upcoming.unshift({
              id: newId,
              doctor: data.doctorName,
              spec: data.spec,
              date: `${data.date}${data.time ? `, ${data.time}` : ''}`,
              type: formattedType,
              status: "pending"
            });
            saveAppointments(appts);

            const pts = getMergedPatients();
            pts.unshift({
               id: "pat-" + Date.now(),
               appointment_id: newId,
               name: data.patientName || "Current Patient",
               symptoms: data.symptoms || "General Checkup",
               type: formattedType,
               status: "pending",
               avatar: (data.patientName || "CP").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
            });
            saveAppointments(appts); // Make sure we save it
            savePatients(pts);

            publishSync({ type: 'NEW_APPOINTMENT' });
            return { message: "Mock booked", id: newId };
        }
        throw err;
    }
  }

  async approveAppointment(id: string) {
    try {
      if (_isForceDemoMode) throw new Error("Force demo mode");
      const res = await this.request<{message: string}>(`/appointments/${id}/approve`, { method: "PUT" });
      publishSync({ type: 'APPOINTMENT_APPROVED', payload: { id } });
      return res;
    } catch (err: any) {
      if (_isForceDemoMode || err.message === "Failed to fetch" || err.message.includes("demo") || err.message.includes("HTTP ") || err.message === "Invalid token") {
         const appts = getMergedAppointments();
         appts.upcoming = appts.upcoming.map((a: any) => a.id === id ? { ...a, status: "approved" } : a);
         saveAppointments(appts);
         const pts = getMergedPatients();
         pts.forEach((p: any) => { if (p.appointment_id === id) p.status = "approved"; });
         savePatients(pts);
         publishSync({ type: 'APPOINTMENT_APPROVED', payload: { id } });
         return { message: "Approved" };
      }
      throw err;
    }
  }

  async rejectAppointment(id: string) {
    try {
      if (_isForceDemoMode) throw new Error("Force demo mode");
      const res = await this.request<{message: string}>(`/appointments/${id}/reject`, { method: "PUT" });
      publishSync({ type: 'APPOINTMENT_REJECTED', payload: { id } });
      return res;
    } catch (err: any) {
      if (_isForceDemoMode || err.message === "Failed to fetch" || err.message.includes("demo") || err.message.includes("HTTP ") || err.message === "Invalid token") {
         const appts = getMergedAppointments();
         appts.upcoming = appts.upcoming.filter((a: any) => a.id !== id);
         saveAppointments(appts);
         const pts = getMergedPatients();
         const newPts = pts.filter((p: any) => p.appointment_id !== id);
         savePatients(newPts);
         publishSync({ type: 'APPOINTMENT_REJECTED', payload: { id } });
         return { message: "Rejected" };
      }
      throw err;
    }
  }

  // Notifications
  async getNotifications() {
    return this.withFallback(
      () => this.request<typeof demoNotifications>("/notifications/"),
      demoNotifications
    );
  }

  // Health records
  async getPatientRecords(patientId: string) {
    return this.withFallback(
      async () => {
        const records = await this.request<unknown[]>(`/records/patient/${patientId}`).catch(() => []);
        const validRecords = Array.isArray(records) ? records : [];
        if (validRecords.length === 0) {
          // If no records from backend and fallback is not disabled
          return [];
        }
        return validRecords;
      },
      demoRecords
    );
  }

  async addHealthRecord(data: { patient_id: string; type: string; title: string; description: string }) {
    return this.withFallback(
      () => this.request<{ message: string; id: string }>("/records/add", {
        method: "POST",
        body: JSON.stringify(data),
      }),
      { message: "Demo Record Added", id: "demo-rec-1" }
    );
  }

  // Patient dashboard
  async getPatientDashboard() {
    return this.withFallback(
      () => this.request<typeof demoPatientDashboard>("/patient/dashboard"),
      demoPatientDashboard
    );
  }

  // Doctor dashboard
  async getDoctorDashboard() {
    return this.withFallback(
      () => this.request<typeof demoDoctorDashboard>("/doctor/dashboard"),
      demoDoctorDashboard
    );
  }

  // Patients waiting (doctor view)
  async getPatientsWaiting() {
    return this.withFallback(
      async () => {
        const res = await this.request<typeof demoPatients>("/doctor/patients-waiting");
        if (!res || res.length === 0) throw new Error("Force demo mode");
        return res;
      },
      getMergedPatients()
    );
  }

  // Emergency hospitals
  async getEmergencyHospitals() {
    return this.withFallback(
      () => this.request<Array<{ hospital_name: string; phone_number: string; location: string; distance: number }>>("/emergency/hospitals"),
      [
        { hospital_name: "District Hospital, Chandpur", phone_number: "02342-123456", location: "District HQ", distance: 5 },
        { hospital_name: "PHC Wardha", phone_number: "02342-234567", location: "Wardha", distance: 12 },
        { hospital_name: "Rural Health Center", phone_number: "02342-345678", location: "Nearby Village", distance: 2 },
      ]
    );
  }

  async getNearbyHospitals(lat: number, lng: number) {
    try {
      const res = await axios.get(`${API_BASE}/emergency/hospitals/nearby?lat=${lat}&lng=${lng}`);
      return res.data;
    } catch (e) {
      console.warn("Falling back to generic emergency hospitals due to fetch failure", e);
      return [];
    }
  }
}

export const api = new ApiService();
