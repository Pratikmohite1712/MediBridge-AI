import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface DemoModeContextType {
  isDemoMode: boolean;
  forceDemoMode: boolean;
  setForceDemoMode: (v: boolean) => void;
  activateDemoMode: () => void;
}

const DemoModeContext = createContext<DemoModeContextType | null>(null);

export const useDemoMode = () => {
  const ctx = useContext(DemoModeContext);
  if (!ctx) throw new Error("useDemoMode must be used within DemoModeProvider");
  return ctx;
};

export const DemoModeProvider = ({ children }: { children: ReactNode }) => {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [forceDemoMode, setForceDemoMode] = useState(false);

  const activateDemoMode = useCallback(() => {
    if (!isDemoMode) {
      console.warn("Backend unavailable. Using demo data.");
      setIsDemoMode(true);
    }
  }, [isDemoMode]);

  return (
    <DemoModeContext.Provider value={{ isDemoMode: isDemoMode || forceDemoMode, forceDemoMode, setForceDemoMode, activateDemoMode }}>
      {children}
    </DemoModeContext.Provider>
  );
};
