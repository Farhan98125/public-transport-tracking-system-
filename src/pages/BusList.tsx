import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import type { Bus } from "@/data/transit";

interface BusListProps {
  buses: Bus[];
  from: string;
  to: string;
  onSelectBus: (bus: Bus) => void;
  isSaved?: boolean;
  onSaveRoute?: () => void;
  isLoggedIn?: boolean;
}

export default function BusList({ buses, from, to, onSelectBus, isSaved, onSaveRoute, isLoggedIn }: BusListProps) {
  const [timeFilter, setTimeFilter] = useState("");
  const [busFilter, setBusFilter] = useState("");
  const [, navigate] = useLocation();

  const filtered = useMemo(() => {
    return buses.filter((bus) => {
      const matchesBus = bus.busNumber.toLowerCase().includes(busFilter.toLowerCase());
      const matchesTime = timeFilter
        ? bus.departureTime.toLowerCase().includes(timeFilter.toLowerCase())
        : true;
      return matchesBus && matchesTime;
    });
  }, [buses, busFilter, timeFilter]);

  const handleSelect = (bus: Bus) => {
    onSelectBus(bus);
    navigate("/bus-details");
  };

  return (
    <div className="bus-list-page min-h-screen flex flex-col">
      {/* Header */}
      <div className="bus-list-header sticky top-0 z-20 shadow">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => navigate("/")}
              className="back-btn p-2 rounded-full transition-colors"
              title="Back"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div className="flex-1">
              <h2 className="text-lg font-bold leading-tight">Available Buses</h2>
              <p className="text-xs opacity-70 font-medium">
                {from} <span className="text-yellow-400 font-bold">→</span> {to}
              </p>
            </div>
            {/* Save route button */}
            {isLoggedIn && from && to && (
              <button
                onClick={onSaveRoute}
                disabled={isSaved}
                title={isSaved ? "Route saved" : "Save this route"}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isSaved
                    ? "bg-yellow-400/20 border-yellow-400/30 text-yellow-400 cursor-default"
                    : "bg-white/8 border-white/15 text-white/60 hover:border-yellow-400/40 hover:text-yellow-400"
                }`}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
                {isSaved ? "Saved" : "Save"}
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex gap-2">
            <div className="flex-1 flex items-center gap-2 bg-white/10 border border-white/20 rounded-xl px-3 py-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="opacity-60"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              <input
                type="text"
                placeholder="Bus number..."
                value={busFilter}
                onChange={(e) => setBusFilter(e.target.value)}
                className="flex-1 bg-transparent text-sm text-white placeholder-white/50 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-xl px-3 py-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="opacity-60"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              <input
                type="text"
                placeholder="Time (e.g. 08)"
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="w-28 bg-transparent text-sm text-white placeholder-white/50 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bus cards */}
      <div className="flex-1 max-w-lg mx-auto w-full px-4 py-4 flex flex-col gap-3">
        {!isLoggedIn && (
          <div className="bg-yellow-400/10 border border-yellow-400/20 rounded-xl px-4 py-3 flex items-center gap-3 text-xs text-yellow-300">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>
            <span>
              <button onClick={() => navigate("/login")} className="underline font-semibold">Login</button> to save routes and track your trips
            </span>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 py-20 text-center">
            <div className="text-5xl mb-4">🚌</div>
            <p className="text-white/80 font-semibold text-lg">No buses found</p>
            <p className="text-white/50 text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          filtered.map((bus, i) => (
            <BusCard key={bus.id} bus={bus} index={i} onSelect={() => handleSelect(bus)} />
          ))
        )}

        {buses.length > 0 && (
          <p className="text-center text-white/40 text-xs mt-2 pb-4">
            Showing {filtered.length} of {buses.length} buses · GPS-tracked
          </p>
        )}
      </div>
    </div>
  );
}

function BusCard({ bus, index, onSelect }: { bus: Bus; index: number; onSelect: () => void }) {
  const colors = ["#FACC15", "#34D399", "#60A5FA", "#F472B6", "#A78BFA"];
  const color = colors[index % colors.length];
  const isCustom = bus.id.startsWith("custom-");

  return (
    <button
      onClick={onSelect}
      className="bus-card w-full text-left rounded-2xl p-4 shadow-lg border transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black shadow-sm shrink-0"
            style={{ background: color + "22", color }}
          >
            BUS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-base font-black" style={{ color }}>{bus.busNumber}</p>
              {isCustom && (
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-green-500/15 text-green-400 font-semibold">New</span>
              )}
            </div>
            <p className="text-xs text-white/60 font-medium">{bus.stops.length} stops</p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="flex items-center gap-1.5 justify-end mb-1">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-xs font-semibold">Live</span>
          </div>
          <p className="text-white text-xs font-medium">{bus.departureTime}</p>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-white/50">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="10" r="3"/><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
          <span>{bus.from}</span>
        </div>
        <div className="flex-1 mx-2 border-t border-dashed border-white/20" />
        <div className="flex items-center gap-1.5 text-xs text-white/50">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>{bus.to}</span>
        </div>
        <div className="ml-3 text-xs text-white/50">ETA {bus.arrivalTime}</div>
      </div>

      <div className="mt-2 text-xs text-white/40 text-right">
        Tap to track on map →
      </div>
    </button>
  );
}
