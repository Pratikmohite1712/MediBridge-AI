import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { api, setDemoModeActivator, setForceDemoFlag } from "@/services/api";
import { useDemoMode } from "@/contexts/DemoModeContext";

export type UserRole = "patient" | "doctor";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  location?: string;
  specialization?: string;
  regNumber?: string;
  verified?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  signup: (userData: Partial<User> & { password: string }, licenseFile?: File) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { activateDemoMode, forceDemoMode } = useDemoMode();

  // Wire demo mode activator into API service
  useEffect(() => {
    setDemoModeActivator(activateDemoMode);
  }, [activateDemoMode]);

  useEffect(() => {
    setForceDemoFlag(forceDemoMode);
  }, [forceDemoMode]);

  // Restore session
  useEffect(() => {
    const token = api.getToken();
    const saved = localStorage.getItem("medibridge_user");
    if (token && saved) {
      try { setUser(JSON.parse(saved)); } catch { api.setToken(null); localStorage.removeItem("medibridge_user"); }
    }
  }, []);

  const persistUser = (u: User) => {
    setUser(u);
    localStorage.setItem("medibridge_user", JSON.stringify(u));
    localStorage.setItem("role", u.role);
  };

  const login = async (email: string, password: string, role: UserRole) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.loginUser(email, password, role);
      api.setToken(res.access_token);
      persistUser({ id: res.user_id, name: res.name, email, role: res.role as UserRole });
    } catch (err: any) {
      const errMsg = err.message || err;
      setError(typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (userData: Partial<User> & { password: string }, licenseFile?: File) => {
    setLoading(true);
    setError(null);
    try {
      let res;
      if (userData.role === "doctor") {
        const fd = new FormData();
        fd.append("name", userData.name || "");
        fd.append("email", userData.email || "");
        fd.append("password", userData.password);
        if (userData.phone) fd.append("phone", userData.phone);
        if (userData.specialization) fd.append("specialization", userData.specialization);
        if ((userData as any).hospital) fd.append("clinic_name", (userData as any).hospital);
        if (userData.regNumber) fd.append("registration_number", userData.regNumber);
        if (licenseFile) fd.append("license_file", licenseFile);
        res = await api.signupDoctor(fd);
      } else {
        res = await api.signupPatient({
          name: userData.name || "", email: userData.email || "", password: userData.password,
          phone: userData.phone, age: (userData as any).age ? parseInt((userData as any).age) : undefined, village: userData.location,
        });
      }
      api.setToken(res.access_token);
      persistUser({ id: res.user_id, name: res.name, email: userData.email || "", role: res.role as UserRole });
    } catch (err: any) {
      const errMsg = err.message || err;
      setError(typeof errMsg === "string" ? errMsg : JSON.stringify(errMsg));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => { 
    setUser(null); 
    api.setToken(null); 
    localStorage.removeItem("medibridge_user"); 
    localStorage.removeItem("role");
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isAuthenticated: !!user, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};
