import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ActivityLogEntry } from '../types';

interface AppState {
  activityLog: ActivityLogEntry[];
  demoModeEnabled: boolean;
  currentScenario: string | null;
}

interface AppContextType extends AppState {
  addActivity: (message: string) => void;
  setDemoMode: (enabled: boolean) => void;
  setCurrentScenario: (scenarioId: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const [demoModeEnabled, setDemoModeEnabled] = useState(true);
  const [currentScenario, setCurrentScenario] = useState<string | null>('completed_work_order_not_billed');

  const addActivity = (message: string) => {
    const entry: ActivityLogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      message,
    };
    setActivityLog(prev => [entry, ...prev].slice(0, 10)); // Keep last 10
  };

  const value: AppContextType = {
    activityLog,
    demoModeEnabled,
    currentScenario,
    addActivity,
    setDemoMode: setDemoModeEnabled,
    setCurrentScenario,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
