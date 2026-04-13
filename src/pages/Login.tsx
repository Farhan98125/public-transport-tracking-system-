import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth, type Role } from "@/context/AuthContext";

export default function Login() {
  const [role, setRole] = useState<"admin" | "user">("user");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const [, navigate] = useLocation();

  const handleLogin = () => {
    if (!username.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setError("");
    setTimeout(() => {
      const ok = login(username.trim(), password, role as Role);
      if (ok) {
        navigate(role === "admin" ? "/admin" : "/user");
      } else {
        setError("Invalid credentials. Please try again.");
      }
      setLoading(false);
    }, 700);
  };

  return (
    <div className="login-page min-h-screen flex flex-col items-center justify-center px-4 relative">
      <div className="map-bg" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-yellow-400 flex items-center justify-center shadow-xl">
              <span className="text-2xl">🚌</span>
            </div>
          </div>
          <h1 className="text-white font-black text-3xl">CityBus</h1>
          <p className="text-white/50 text-sm mt-1">Smart Transport Tracking</p>
        </div>

        {/* Role tabs */}
        <div className="flex gap-2 mb-6 p-1 bg-white/8 rounded-xl border border-white/10">
          {(["user", "admin"] as const).map((r) => (
            <button
              key={r}
              onClick={() => { setRole(r); setError(""); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-bold capitalize transition-all ${
                role === r
                  ? r === "admin"
                    ? "bg-orange-500 text-white shadow"
                    : "bg-yellow-400 text-gray-900 shadow"
                  : "text-white/50 hover:text-white/80"
              }`}
            >
              {r === "admin" ? "Admin" : "Passenger"}
            </button>
          ))}
        </div>

        {/* Form card */}
        <div className="login-card rounded-2xl p-6 shadow-2xl border border-white/10">
          <h2 className="text-white font-bold text-lg mb-1">
            {role === "admin" ? "Admin Login" : "Passenger Login"}
          </h2>
          <p className="text-white/40 text-xs mb-5">
            {role === "admin"
              ? "Manage buses, routes, and schedules"
              : "Track buses and save your favourite routes"}
          </p>

          {/* Hint */}
          <div className="mb-4 bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white/50">
            {role === "admin" ? (
              <>Username: <span className="text-yellow-400 font-mono">admin</span> · Password: <span className="text-yellow-400 font-mono">admin123</span></>
            ) : (
              <>Any name (3+ chars) · Password: <span className="text-yellow-400 font-mono">user123</span></>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/40 mb-1.5 uppercase tracking-wide">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                placeholder={role === "admin" ? "admin" : "Your name"}
                className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/15 text-white placeholder-white/30 text-sm focus:outline-none focus:border-yellow-400/60 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/40 mb-1.5 uppercase tracking-wide">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/15 text-white placeholder-white/30 text-sm focus:outline-none focus:border-yellow-400/60 transition-colors"
              />
            </div>

            {error && (
              <p className="text-red-400 text-xs font-medium flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>
                {error}
              </p>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-bold text-sm shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-1 ${
                role === "admin"
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-400"
                  : "bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 hover:from-yellow-300"
              }`}
            >
              {loading ? <><span className="spinner border-white/30 border-t-white" /> Logging in...</> : `Login as ${role === "admin" ? "Admin" : "Passenger"}`}
            </button>
          </div>
        </div>

        <button
          onClick={() => navigate("/")}
          className="mt-5 w-full text-center text-white/40 text-xs hover:text-white/70 transition-colors"
        >
          ← Back to home without login
        </button>
      </div>
    </div>
  );
}
