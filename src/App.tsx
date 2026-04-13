import { Switch, Route, Router as WouterRouter } from "wouter";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { DataProvider, useData } from "@/context/DataContext";
import Navbar from "@/components/Navbar";
import Home from "@/pages/Home";
import BusList from "@/pages/BusList";
import BusDetails from "@/pages/BusDetails";
import Login from "@/pages/Login";
import AdminPanel from "@/pages/AdminPanel";
import UserPanel from "@/pages/UserPanel";
import { findBuses } from "@/data/transit";
import type { Bus } from "@/data/transit";

const queryClient = new QueryClient();

function AppRoutes() {
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  const [buses, setBuses] = useState<Bus[]>([]);
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const { allBuses } = useData();
  const { user } = useAuth();
  const { recordTrip, saveRoute, isRouteSaved } = useData();

  const handleSearch = (from: string, to: string) => {
    setSearchFrom(from);
    setSearchTo(to);
    // Search across all buses (static + admin-added)
    const staticResults = findBuses(from, to);
    const extraResults = allBuses.filter((bus) => {
      const fl = from.toLowerCase();
      const tl = to.toLowerCase();
      return (
        bus.from.toLowerCase().includes(fl) ||
        bus.stops.some((s) => s.name.toLowerCase().includes(fl))
      ) && (
        bus.to.toLowerCase().includes(tl) ||
        bus.stops.some((s) => s.name.toLowerCase().includes(tl))
      );
    });
    const combined = [...new Map([...staticResults, ...extraResults].map((b) => [b.id, b])).values()];
    setBuses(combined.length > 0 ? combined : allBuses);
  };

  const handleSelectBus = (bus: Bus) => {
    setSelectedBus(bus);
    if (user) recordTrip(bus);
  };

  const noNavRoutes = ["/login", "/admin"];

  return (
    <div className="app-shell min-h-screen flex flex-col">
      <Switch>
        {noNavRoutes.map((r) => (
          <Route key={r} path={r} component={() => null} />
        ))}
        <Route component={() => <Navbar />} />
      </Switch>

      <main className="flex-1 flex flex-col">
        <Switch>
          <Route path="/" component={() => <Home onSearch={handleSearch} />} />
          <Route
            path="/buses"
            component={() => (
              <BusList
                buses={buses}
                from={searchFrom}
                to={searchTo}
                onSelectBus={handleSelectBus}
                isSaved={isRouteSaved(searchFrom, searchTo)}
                onSaveRoute={() => saveRoute(searchFrom, searchTo)}
                isLoggedIn={!!user}
              />
            )}
          />
          <Route
            path="/bus-details"
            component={() => <BusDetails bus={selectedBus} />}
          />
          <Route path="/login" component={Login} />
          <Route path="/admin" component={() =>
            user?.role === "admin" ? <AdminPanel /> : <Login />
          } />
          <Route path="/user" component={() =>
            user ? <UserPanel /> : <Login />
          } />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <DataProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <AppRoutes />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </DataProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
