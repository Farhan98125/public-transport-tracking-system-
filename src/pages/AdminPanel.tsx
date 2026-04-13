import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import type { Bus, Stop } from "@/data/transit";
import { routes as staticRoutes } from "@/data/transit";

interface StopInput {
  name: string;
  lat: string;
  lng: string;
  arrivalTime: string;
}

const defaultStop = (): StopInput => ({ name: "", lat: "", lng: "", arrivalTime: "" });

function genId() {
  return "custom-" + Math.random().toString(36).slice(2, 8);
}

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const { extraBuses, addBus, removeBus, allBuses } = useData();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<"overview" | "add" | "manage">("overview");

  // Form state
  const [busNumber, setBusNumber] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [stops, setStops] = useState<StopInput[]>([defaultStop(), defaultStop()]);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const handleAddStop = () => setStops((prev) => [...prev, defaultStop()]);
  const handleRemoveStop = (i: number) => setStops((prev) => prev.filter((_, idx) => idx !== i));
  const updateStop = (i: number, field: keyof StopInput, value: string) => {
    setStops((prev) => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s));
  };

  const handleSubmit = () => {
    setFormError("");
    setFormSuccess("");
    if (!busNumber.trim() || !from.trim() || !to.trim() || !departureTime.trim() || !arrivalTime.trim()) {
      setFormError("Please fill all required fields.");
      return;
    }
    for (const s of stops) {
      if (!s.name.trim() || !s.arrivalTime.trim()) {
        setFormError("Each stop needs a name and arrival time.");
        return;
      }
    }
    const parsedStops: Stop[] = stops.map((s, i) => ({
      name: s.name.trim(),
      lat: parseFloat(s.lat) || 12.97 + i * 0.02,
      lng: parseFloat(s.lng) || 77.59 + i * 0.02,
      arrivalTime: s.arrivalTime.trim(),
    }));

    const newBus: Bus = {
      id: genId(),
      busNumber: busNumber.trim(),
      from: from.trim(),
      to: to.trim(),
      departureTime: departureTime.trim(),
      arrivalTime: arrivalTime.trim(),
      stops: parsedStops,
    };
    addBus(newBus);
    setFormSuccess(`Bus ${newBus.busNumber} added successfully!`);
    setBusNumber(""); setFrom(""); setTo(""); setDepartureTime(""); setArrivalTime("");
    setStops([defaultStop(), defaultStop()]);
    setTimeout(() => setFormSuccess(""), 3000);
  };

  const staticCount = staticRoutes.flatMap((r) => r.buses).length;

  return (
    <div className="admin-page min-h-screen flex flex-col">
      {/* Admin header */}
      <div className="admin-header border-b border-white/8 shadow-lg sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none">Admin Dashboard</p>
              <p className="text-orange-400 text-xs font-medium">Welcome, {user?.username}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/")} className="text-xs text-white/50 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/8 transition-colors">
              ← App
            </button>
            <button onClick={() => { logout(); navigate("/"); }} className="text-xs text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-colors flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
              Logout
            </button>
          </div>
        </div>
        {/* Tabs */}
        <div className="max-w-4xl mx-auto px-4 flex gap-1 pb-3">
          {(["overview", "add", "manage"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold capitalize transition-all ${
                tab === t ? "bg-orange-500 text-white shadow" : "text-white/50 hover:text-white hover:bg-white/8"
              }`}
            >
              {t === "add" ? "Add Bus" : t === "manage" ? "Manage Buses" : "Overview"}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto w-full px-4 py-6 flex-1">

        {/* ===== OVERVIEW ===== */}
        {tab === "overview" && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Total Buses", value: allBuses.length, icon: "🚌", color: "bg-yellow-400/15 border-yellow-400/20 text-yellow-400" },
                { label: "Admin Added", value: extraBuses.length, icon: "✅", color: "bg-green-400/15 border-green-400/20 text-green-400" },
                { label: "Static Routes", value: staticCount, icon: "🗺️", color: "bg-blue-400/15 border-blue-400/20 text-blue-400" },
                { label: "Total Stops", value: allBuses.reduce((a, b) => a + b.stops.length, 0), icon: "📍", color: "bg-purple-400/15 border-purple-400/20 text-purple-400" },
              ].map((stat) => (
                <div key={stat.label} className={`admin-card rounded-2xl p-4 border flex flex-col gap-1 ${stat.color}`}>
                  <span className="text-2xl">{stat.icon}</span>
                  <p className="text-2xl font-black">{stat.value}</p>
                  <p className="text-xs text-white/50 font-medium">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="admin-card rounded-2xl p-5 border border-white/8">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-orange-400"><path d="M9 17H7A5 5 0 017 7h2M15 7h2a5 5 0 010 10h-2M8 12h8"/></svg>
                All Active Buses
              </h3>
              <div className="flex flex-col gap-2">
                {allBuses.map((bus, i) => {
                  const isCustom = extraBuses.some((b) => b.id === bus.id);
                  return (
                    <div key={bus.id} className="flex items-center justify-between bg-white/4 rounded-xl px-4 py-3 border border-white/6">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-white/30 w-5">{i + 1}</span>
                        <span className={`font-bold text-sm ${isCustom ? "text-green-400" : "text-yellow-400"}`}>{bus.busNumber}</span>
                        <span className="text-white/50 text-xs">{bus.from} → {bus.to}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isCustom ? "bg-green-500/15 text-green-400" : "bg-yellow-500/15 text-yellow-400"}`}>
                          {isCustom ? "Admin Added" : "System"}
                        </span>
                        {isCustom && (
                          <button onClick={() => removeBus(bus.id)} className="text-red-400 hover:text-red-300 p-1 rounded-lg hover:bg-red-500/10 transition-colors">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6m5 0V4h4v2"/></svg>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ===== ADD BUS ===== */}
        {tab === "add" && (
          <div className="admin-card rounded-2xl p-6 border border-white/8 max-w-xl">
            <h3 className="text-white font-bold text-lg mb-1">Add New Bus</h3>
            <p className="text-white/40 text-sm mb-6">New bus will be immediately visible to passengers</p>

            <div className="flex flex-col gap-4">
              {/* Bus Number */}
              <FieldGroup label="Bus Number *">
                <input type="text" value={busNumber} onChange={(e) => setBusNumber(e.target.value)} placeholder="e.g. BUS-401" className="admin-input" />
              </FieldGroup>

              <div className="grid grid-cols-2 gap-3">
                <FieldGroup label="From *">
                  <input type="text" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Origin" className="admin-input" />
                </FieldGroup>
                <FieldGroup label="To *">
                  <input type="text" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Destination" className="admin-input" />
                </FieldGroup>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FieldGroup label="Departure *">
                  <input type="text" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)} placeholder="e.g. 07:00 AM" className="admin-input" />
                </FieldGroup>
                <FieldGroup label="Arrival *">
                  <input type="text" value={arrivalTime} onChange={(e) => setArrivalTime(e.target.value)} placeholder="e.g. 08:30 AM" className="admin-input" />
                </FieldGroup>
              </div>

              {/* Stops */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-semibold text-white/40 uppercase tracking-wide">Stops ({stops.length})</label>
                  <button onClick={handleAddStop} className="text-xs text-yellow-400 hover:text-yellow-300 flex items-center gap-1 font-semibold">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    Add Stop
                  </button>
                </div>
                <div className="flex flex-col gap-3">
                  {stops.map((stop, i) => (
                    <div key={i} className="bg-white/4 rounded-xl p-3 border border-white/8">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-white/40">Stop {i + 1}{i === 0 ? " (Origin)" : i === stops.length - 1 ? " (Destination)" : ""}</span>
                        {stops.length > 2 && (
                          <button onClick={() => handleRemoveStop(i)} className="text-red-400/70 hover:text-red-400 text-xs">Remove</button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text" value={stop.name} onChange={(e) => updateStop(i, "name", e.target.value)}
                          placeholder="Stop name *" className="admin-input text-xs"
                        />
                        <input
                          type="text" value={stop.arrivalTime} onChange={(e) => updateStop(i, "arrivalTime", e.target.value)}
                          placeholder="Time * (e.g. 07:15 AM)" className="admin-input text-xs"
                        />
                        <input
                          type="text" value={stop.lat} onChange={(e) => updateStop(i, "lat", e.target.value)}
                          placeholder="Latitude (optional)" className="admin-input text-xs"
                        />
                        <input
                          type="text" value={stop.lng} onChange={(e) => updateStop(i, "lng", e.target.value)}
                          placeholder="Longitude (optional)" className="admin-input text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {formError && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 text-green-400 text-sm flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  {formSuccess}
                </div>
              )}

              <button
                onClick={handleSubmit}
                className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg hover:from-orange-400 transition-all flex items-center justify-center gap-2"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add Bus to Network
              </button>
            </div>
          </div>
        )}

        {/* ===== MANAGE ===== */}
        {tab === "manage" && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-bold text-lg">Admin-Added Buses</h3>
              <span className="text-white/40 text-sm">{extraBuses.length} buses</span>
            </div>

            {extraBuses.length === 0 ? (
              <div className="admin-card rounded-2xl p-10 text-center border border-white/8">
                <div className="text-4xl mb-3">🚌</div>
                <p className="text-white/50 font-medium">No buses added yet</p>
                <button onClick={() => setTab("add")} className="mt-4 text-orange-400 text-sm font-semibold hover:text-orange-300">
                  Add your first bus →
                </button>
              </div>
            ) : (
              extraBuses.map((bus) => (
                <div key={bus.id} className="admin-card rounded-2xl border border-white/8 overflow-hidden">
                  <div className="px-5 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-green-400/15 flex items-center justify-center">
                        <span className="text-green-400 font-black text-xs">BUS</span>
                      </div>
                      <div>
                        <p className="text-green-400 font-black text-base">{bus.busNumber}</p>
                        <p className="text-white/50 text-xs">{bus.from} → {bus.to}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeBus(bus.id)}
                      className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors font-semibold"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6m5 0V4h4v2"/></svg>
                      Delete
                    </button>
                  </div>
                  <div className="px-5 pb-4 border-t border-white/6 pt-3">
                    <p className="text-xs text-white/30 mb-2 font-semibold uppercase tracking-wide">Stops</p>
                    <div className="flex flex-wrap gap-1.5">
                      {bus.stops.map((s) => (
                        <span key={s.name} className="text-xs px-2 py-0.5 bg-white/6 border border-white/8 rounded-full text-white/60">
                          {s.name} · {s.arrivalTime}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-white/40 mb-1.5 uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

import type { ReactNode } from "react";
