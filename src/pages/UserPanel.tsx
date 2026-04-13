import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { formatDistanceToNow } from "date-fns";

export default function UserPanel() {
  const { user, logout } = useAuth();
  const { savedRoutes, recentTrips, removeSavedRoute, clearHistory, allBuses } = useData();
  const [, navigate] = useLocation();

  const totalRoutes = [...new Set(allBuses.map((b) => `${b.from}→${b.to}`))].length;

  return (
    <div className="user-page min-h-screen flex flex-col">
      {/* User header */}
      <div className="admin-header border-b border-white/8 sticky top-0 z-20 shadow">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-yellow-400 flex items-center justify-center shadow">
              <span className="text-lg font-black text-gray-900">
                {user?.username?.[0]?.toUpperCase() ?? "U"}
              </span>
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none">{user?.username}</p>
              <p className="text-yellow-400 text-xs font-medium">Passenger</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/")} className="text-xs text-white/50 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/8 transition-colors">
              ← Back to app
            </button>
            <button onClick={() => { logout(); navigate("/"); }} className="text-xs text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-colors flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto w-full px-4 py-6 flex flex-col gap-6">

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Saved Routes", value: savedRoutes.length, icon: "⭐", color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/15" },
            { label: "Trips Viewed", value: recentTrips.length, icon: "🚌", color: "text-blue-400 bg-blue-400/10 border-blue-400/15" },
            { label: "Live Routes", value: totalRoutes, icon: "🗺️", color: "text-green-400 bg-green-400/10 border-green-400/15" },
          ].map((s) => (
            <div key={s.label} className={`rounded-2xl p-4 border flex flex-col items-center text-center gap-1 ${s.color}`}>
              <span className="text-2xl">{s.icon}</span>
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-xs text-white/40 font-medium">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Saved routes */}
        <div className="admin-card rounded-2xl border border-white/8">
          <div className="px-5 py-4 border-b border-white/6 flex items-center justify-between">
            <h3 className="text-white font-bold flex items-center gap-2">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="text-yellow-400"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
              Saved Routes
            </h3>
            {savedRoutes.length > 0 && (
              <button onClick={() => { if (confirm("Clear all saved routes?")) savedRoutes.forEach((r) => removeSavedRoute(r.from, r.to)); }} className="text-xs text-red-400/70 hover:text-red-400 transition-colors">
                Clear all
              </button>
            )}
          </div>
          <div className="p-3 flex flex-col gap-2">
            {savedRoutes.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-white/30 text-sm">No saved routes yet</p>
                <button onClick={() => navigate("/")} className="mt-2 text-yellow-400 text-xs hover:text-yellow-300 font-semibold">
                  Find and save routes →
                </button>
              </div>
            ) : (
              savedRoutes.map((route) => (
                <div key={`${route.from}-${route.to}`} className="flex items-center justify-between bg-white/4 rounded-xl px-4 py-3 border border-white/6 group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-yellow-400/15 flex items-center justify-center">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-yellow-400"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">{route.from} → {route.to}</p>
                      <p className="text-white/30 text-xs">Saved {formatDistanceToNow(new Date(route.savedAt), { addSuffix: true })}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { navigate("/buses"); }}
                      className="text-xs text-yellow-400 hover:text-yellow-300 px-2 py-1 rounded-lg bg-yellow-400/10 font-semibold"
                    >
                      Track
                    </button>
                    <button
                      onClick={() => removeSavedRoute(route.from, route.to)}
                      className="text-xs text-red-400/70 hover:text-red-400 px-2 py-1 rounded-lg bg-red-500/10"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent trips */}
        <div className="admin-card rounded-2xl border border-white/8">
          <div className="px-5 py-4 border-b border-white/6 flex items-center justify-between">
            <h3 className="text-white font-bold flex items-center gap-2">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-400"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              Recent Trips
            </h3>
            {recentTrips.length > 0 && (
              <button onClick={clearHistory} className="text-xs text-red-400/70 hover:text-red-400 transition-colors">
                Clear history
              </button>
            )}
          </div>
          <div className="p-3 flex flex-col gap-2">
            {recentTrips.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-white/30 text-sm">No trips tracked yet</p>
                <button onClick={() => navigate("/")} className="mt-2 text-blue-400 text-xs hover:text-blue-300 font-semibold">
                  Start tracking →
                </button>
              </div>
            ) : (
              recentTrips.map((trip, i) => (
                <div key={i} className="flex items-center justify-between bg-white/4 rounded-xl px-4 py-3 border border-white/6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-400/15 flex items-center justify-center">
                      <span className="text-blue-400 font-black text-xs">BUS</span>
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">{trip.busNumber}</p>
                      <p className="text-white/40 text-xs">{trip.from} → {trip.to}</p>
                    </div>
                  </div>
                  <p className="text-white/30 text-xs">{formatDistanceToNow(new Date(trip.viewedAt), { addSuffix: true })}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live bus network */}
        <div className="admin-card rounded-2xl border border-white/8">
          <div className="px-5 py-4 border-b border-white/6">
            <h3 className="text-white font-bold flex items-center gap-2">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-green-400"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              Live Bus Network
            </h3>
            <p className="text-white/30 text-xs mt-0.5">All buses currently active in your city</p>
          </div>
          <div className="p-3 flex flex-col gap-2">
            {allBuses.map((bus) => (
              <div key={bus.id} className="flex items-center justify-between bg-white/4 rounded-xl px-4 py-2.5 border border-white/6">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-green-400 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    LIVE
                  </span>
                  <span className="text-yellow-400 font-bold text-sm">{bus.busNumber}</span>
                  <span className="text-white/40 text-xs">{bus.from} → {bus.to}</span>
                </div>
                <div className="text-xs text-white/30">{bus.departureTime}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
