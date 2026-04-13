import { useState } from "react";
import { useLocation } from "wouter";

interface HomeProps {
  onSearch: (from: string, to: string) => void;
}

export default function Home({ onSearch }: HomeProps) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [, navigate] = useLocation();

  const handleSearch = () => {
    if (!from.trim() || !to.trim()) return;
    setLoading(true);
    setTimeout(() => {
      onSearch(from.trim(), to.trim());
      navigate("/buses");
      setLoading(false);
    }, 900);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="home-page min-h-screen flex flex-col">
      {/* Map-pattern background */}
      <div className="map-bg" aria-hidden="true" />

      {/* Hero section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 relative z-10">
        {/* Tagline */}
        <div className="mb-3 inline-flex items-center gap-2 bg-yellow-400/90 text-yellow-900 text-xs font-semibold px-3 py-1 rounded-full shadow">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-700 inline-block animate-pulse" />
          Live GPS Tracking — Powered by Passenger Crowdsourcing
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white text-center leading-tight drop-shadow-lg mb-2">
          Know exactly when your <span className="text-yellow-400">bus arrives.</span>
        </h1>
        <p className="text-white/80 text-base sm:text-lg text-center max-w-xl mb-10 drop-shadow">
          Real-time public transport tracking for small cities — fast, free, and always up to date.
        </p>

        {/* Search card */}
        <div className="search-card w-full max-w-md bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-white/40">
          <div className="flex flex-col gap-4">
            <div className="relative">
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">From</label>
              <div className="flex items-center border-2 border-gray-200 rounded-xl focus-within:border-yellow-400 transition-colors bg-white">
                <span className="pl-3 text-gray-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="10" r="3"/><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
                </span>
                <input
                  type="text"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="City Center, Railway Station..."
                  className="flex-1 px-3 py-3 bg-transparent text-gray-800 placeholder-gray-400 text-sm focus:outline-none"
                />
              </div>
            </div>

            {/* Swap icon */}
            <div className="flex justify-center -my-2 z-10">
              <button
                onClick={() => { setFrom(to); setTo(from); }}
                className="bg-white border-2 border-gray-200 rounded-full p-1.5 shadow hover:border-yellow-400 hover:text-yellow-500 transition-colors text-gray-400"
                title="Swap"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>
              </button>
            </div>

            <div className="relative">
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">To</label>
              <div className="flex items-center border-2 border-gray-200 rounded-xl focus-within:border-yellow-400 transition-colors bg-white">
                <span className="pl-3 text-gray-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </span>
                <input
                  type="text"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Airport, University..."
                  className="flex-1 px-3 py-3 bg-transparent text-gray-800 placeholder-gray-400 text-sm focus:outline-none"
                />
              </div>
            </div>

            <button
              onClick={handleSearch}
              disabled={loading || !from.trim() || !to.trim()}
              className="find-btn w-full py-3.5 rounded-xl text-sm font-bold tracking-wide shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Searching...
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                  Find Buses
                </>
              )}
            </button>
          </div>

          <p className="mt-4 text-center text-xs text-gray-400">
            Try: "City Center" → "Airport" or "Railway Station" → "University"
          </p>
        </div>

        {/* Quick picks */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {[
            { from: "City Center", to: "Airport" },
            { from: "Railway Station", to: "University" },
            { from: "Hospital", to: "Shopping Mall" },
          ].map((route) => (
            <button
              key={route.from + route.to}
              onClick={() => { setFrom(route.from); setTo(route.to); }}
              className="quick-route-btn text-xs px-4 py-2 rounded-full font-medium shadow transition-all"
            >
              {route.from} → {route.to}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom info strip */}
      <div className="relative z-10 bg-black/30 backdrop-blur-sm text-white/70 text-center text-xs py-3 px-4">
        <span>
          This system uses <strong className="text-yellow-300">passenger mobile GPS data</strong> for real-time tracking in low-infrastructure cities.
          No hardware installation required on buses.
        </span>
      </div>
    </div>
  );
}
