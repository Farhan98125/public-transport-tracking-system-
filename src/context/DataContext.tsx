import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { Bus } from "@/data/transit";
import { routes as staticRoutes } from "@/data/transit";

interface SavedRoute {
  from: string;
  to: string;
  savedAt: string;
}

interface TripRecord {
  busNumber: string;
  from: string;
  to: string;
  viewedAt: string;
}

interface DataContextType {
  extraBuses: Bus[];
  addBus: (bus: Bus) => void;
  removeBus: (id: string) => void;
  savedRoutes: SavedRoute[];
  saveRoute: (from: string, to: string) => void;
  removeSavedRoute: (from: string, to: string) => void;
  isRouteSaved: (from: string, to: string) => boolean;
  recentTrips: TripRecord[];
  recordTrip: (bus: Bus) => void;
  clearHistory: () => void;
  allBuses: Bus[];
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [extraBuses, setExtraBuses] = useState<Bus[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("citybus_extra_buses") || "[]");
    } catch { return []; }
  });

  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("citybus_saved_routes") || "[]");
    } catch { return []; }
  });

  const [recentTrips, setRecentTrips] = useState<TripRecord[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("citybus_trips") || "[]");
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("citybus_extra_buses", JSON.stringify(extraBuses));
  }, [extraBuses]);

  useEffect(() => {
    localStorage.setItem("citybus_saved_routes", JSON.stringify(savedRoutes));
  }, [savedRoutes]);

  useEffect(() => {
    localStorage.setItem("citybus_trips", JSON.stringify(recentTrips));
  }, [recentTrips]);

  const staticBuses = staticRoutes.flatMap((r) => r.buses);
  const allBuses = [...staticBuses, ...extraBuses];

  const addBus = (bus: Bus) => {
    setExtraBuses((prev) => [...prev, bus]);
  };

  const removeBus = (id: string) => {
    setExtraBuses((prev) => prev.filter((b) => b.id !== id));
  };

  const saveRoute = (from: string, to: string) => {
    setSavedRoutes((prev) => {
      if (prev.some((r) => r.from === from && r.to === to)) return prev;
      return [{ from, to, savedAt: new Date().toISOString() }, ...prev];
    });
  };

  const removeSavedRoute = (from: string, to: string) => {
    setSavedRoutes((prev) => prev.filter((r) => !(r.from === from && r.to === to)));
  };

  const isRouteSaved = (from: string, to: string) =>
    savedRoutes.some((r) => r.from === from && r.to === to);

  const recordTrip = (bus: Bus) => {
    setRecentTrips((prev) => [
      { busNumber: bus.busNumber, from: bus.from, to: bus.to, viewedAt: new Date().toISOString() },
      ...prev.slice(0, 19),
    ]);
  };

  const clearHistory = () => {
    setRecentTrips([]);
    setSavedRoutes([]);
  };

  return (
    <DataContext.Provider value={{
      extraBuses, addBus, removeBus, savedRoutes, saveRoute, removeSavedRoute,
      isRouteSaved, recentTrips, recordTrip, clearHistory, allBuses,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
