import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();
  const isHome = location === "/";

  return (
    <nav className="navbar sticky top-0 z-30 shadow-lg">
      <div className="max-w-5xl mx-auto px-4 py-0 flex items-center justify-between h-14">
        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 focus:outline-none group"
        >
          <div className="w-8 h-8 rounded-lg bg-yellow-400 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <span className="text-lg">🚌</span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-white font-black text-base tracking-tight">CityBus</span>
            <span className="text-yellow-400 text-[9px] font-semibold tracking-widest uppercase">Live Tracker</span>
          </div>
        </button>

        {/* Nav links + auth */}
        <div className="flex items-center gap-1">
          <NavLink label="Home" active={isHome} onClick={() => navigate("/")} />
          <NavLink label="About" active={false} onClick={() => {}} />
          <NavLink label="Contact" active={false} onClick={() => {}} />

          <div className="ml-2 h-5 w-px bg-white/15" />

          {user ? (
            <>
              {/* Role badge */}
              <button
                onClick={() => navigate(user.role === "admin" ? "/admin" : "/user")}
                className={`flex items-center gap-1.5 ml-1 px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                  user.role === "admin"
                    ? "bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 border border-orange-500/20"
                    : "bg-yellow-400/15 text-yellow-400 hover:bg-yellow-400/25 border border-yellow-400/20"
                }`}
              >
                {user.role === "admin" ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                )}
                {user.username}
              </button>
              <button
                onClick={() => { logout(); navigate("/"); }}
                className="ml-1 px-2.5 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/80 hover:bg-white/8 transition-all"
                title="Logout"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="ml-1 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-white/70 hover:text-white hover:bg-white/10 transition-all border border-white/10 hover:border-white/20"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
        active
          ? "bg-yellow-400 text-gray-900 shadow"
          : "text-white/70 hover:text-white hover:bg-white/10"
      }`}
    >
      {label}
    </button>
  );
}
