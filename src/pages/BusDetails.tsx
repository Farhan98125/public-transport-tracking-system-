import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import type { Bus, Stop } from "@/data/transit";

interface BusDetailsProps {
  bus: Bus | null;
}

export default function BusDetails({ bus }: BusDetailsProps) {
  const [, navigate] = useLocation();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapReady, setMapReady] = useState(false);
  const [currentStopIdx, setCurrentStopIdx] = useState(0);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const busMarkerRef = useRef<import("leaflet").Marker | null>(null);

  useEffect(() => {
    if (!bus || !mapContainerRef.current) return;

    let L: typeof import("leaflet");
    let animInterval: ReturnType<typeof setInterval>;
    let isMounted = true;

    import("leaflet").then((mod) => {
      if (!isMounted || !mapContainerRef.current) return;
      L = mod.default || mod as typeof import("leaflet");

      // Fix default marker icons
      delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const center = bus.stops[0];
      const map = L.map(mapContainerRef.current!, {
        center: [center.lat, center.lng],
        zoom: 12,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(map);

      // Draw route polyline
      const latlngs = bus.stops.map((s) => [s.lat, s.lng] as [number, number]);
      L.polyline(latlngs, { color: "#FACC15", weight: 4, opacity: 0.85, dashArray: "8 6" }).addTo(map);

      // Stop markers
      bus.stops.forEach((stop, i) => {
        const isFirst = i === 0;
        const isLast = i === bus.stops.length - 1;
        const color = isFirst ? "#22c55e" : isLast ? "#ef4444" : "#60a5fa";
        const stopIcon = L.divIcon({
          html: `<div style="
            width:14px;height:14px;border-radius:50%;
            background:${color};border:2.5px solid white;
            box-shadow:0 0 0 2px ${color}44;
          "></div>`,
          className: "",
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        L.marker([stop.lat, stop.lng], { icon: stopIcon })
          .addTo(map)
          .bindPopup(`<b>${stop.name}</b><br>${stop.arrivalTime}`, { offset: [0, -6] });
      });

      // Bus marker (animated)
      const busIcon = L.divIcon({
        html: `<div style="
          width:34px;height:34px;border-radius:50%;
          background:linear-gradient(135deg,#FACC15,#F59E0B);
          display:flex;align-items:center;justify-content:center;
          font-size:16px;box-shadow:0 2px 10px rgba(251,191,36,0.6);
          border:2.5px solid white;
          animation: busGlow 2s ease-in-out infinite;
        ">🚌</div>`,
        className: "",
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const busMarker = L.marker([bus.stops[0].lat, bus.stops[0].lng], { icon: busIcon }).addTo(map);
      busMarkerRef.current = busMarker;

      // Fit map to route
      map.fitBounds(L.latLngBounds(latlngs), { padding: [30, 30] });

      mapRef.current = map;
      setMapReady(true);

      // GPS simulation: interpolate between stops
      let stopIdx = 0;
      let t = 0;
      const steps = 30;

      animInterval = setInterval(() => {
        if (!isMounted) return;
        const curr = bus.stops[stopIdx];
        const next = bus.stops[Math.min(stopIdx + 1, bus.stops.length - 1)];
        t++;
        if (t >= steps) {
          t = 0;
          if (stopIdx < bus.stops.length - 1) {
            stopIdx++;
            setCurrentStopIdx(stopIdx);
          } else {
            stopIdx = 0;
            setCurrentStopIdx(0);
          }
        }
        const ratio = t / steps;
        const lat = curr.lat + (next.lat - curr.lat) * ratio;
        const lng = curr.lng + (next.lng - curr.lng) * ratio;
        busMarker.setLatLng([lat, lng]);
      }, 100);
    });

    return () => {
      isMounted = false;
      clearInterval(animInterval);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [bus]);

  if (!bus) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <p className="text-white/70 text-lg">No bus selected.</p>
        <button
          onClick={() => navigate("/")}
          className="find-btn px-6 py-3 rounded-xl text-sm font-bold"
        >
          Go Home
        </button>
      </div>
    );
  }

  const activeStop = bus.stops[currentStopIdx];

  return (
    <div className="bus-details-page min-h-screen flex flex-col">
      {/* Header */}
      <div className="bus-list-header sticky top-0 z-20 shadow">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => navigate("/buses")}
            className="back-btn p-2 rounded-full transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-yellow-400 font-black text-xl">{bus.busNumber}</span>
              <span className="flex items-center gap-1 text-green-400 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                LIVE
              </span>
            </div>
            <p className="text-xs text-white/60">{bus.from} → {bus.to}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/40">Departs</p>
            <p className="text-sm font-bold text-white">{bus.departureTime}</p>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-2xl mx-auto w-full px-4 py-4 flex flex-col gap-4">
        {/* GPS Info banner */}
        <div className="bg-yellow-400/15 border border-yellow-400/30 rounded-xl px-4 py-2.5 text-xs text-yellow-300 font-medium flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>
          Location updated via passenger mobile GPS · No bus hardware required
        </div>

        {/* Map */}
        <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10" style={{ height: 280 }}>
          <div ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />
          {!mapReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
              <div className="flex items-center gap-2 text-white/70 text-sm">
                <span className="spinner border-white/30 border-t-white" />
                Loading map...
              </div>
            </div>
          )}
          {/* Live badge */}
          <div className="absolute top-3 right-3 z-[500] bg-black/80 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white text-xs font-semibold">GPS Live</span>
          </div>
        </div>

        {/* Current position */}
        {activeStop && (
          <div className="bus-card rounded-xl px-4 py-3 flex items-center justify-between border border-white/10">
            <div>
              <p className="text-xs text-white/50 mb-0.5">Bus is currently near</p>
              <p className="text-white font-bold text-base">{activeStop.name}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-white/50 mb-0.5">Next stop</p>
              <p className="text-yellow-400 font-semibold text-sm">
                {bus.stops[Math.min(currentStopIdx + 1, bus.stops.length - 1)]?.name ?? "—"}
              </p>
            </div>
          </div>
        )}

        {/* Stop list */}
        <div className="bus-card rounded-2xl border border-white/10 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10">
            <h3 className="text-white font-bold text-sm">Route — All Stops</h3>
          </div>
          <div className="p-2">
            {bus.stops.map((stop, i) => (
              <StopRow
                key={stop.name}
                stop={stop}
                index={i}
                total={bus.stops.length}
                isActive={i === currentStopIdx}
                isPassed={i < currentStopIdx}
              />
            ))}
          </div>
        </div>

        <p className="text-center text-white/30 text-xs pb-4">
          Updates every 2–3 seconds · Simulated GPS data for demo
        </p>
      </div>
    </div>
  );
}

function StopRow({
  stop,
  index,
  total,
  isActive,
  isPassed,
}: {
  stop: Stop;
  index: number;
  total: number;
  isActive: boolean;
  isPassed: boolean;
}) {
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const dotColor = isActive
    ? "#FACC15"
    : isPassed
    ? "#4ade80"
    : isFirst
    ? "#22c55e"
    : isLast
    ? "#ef4444"
    : "#60a5fa";

  return (
    <div className={`flex items-start gap-3 px-2 py-2 rounded-xl transition-colors ${isActive ? "bg-yellow-400/10" : ""}`}>
      {/* Timeline */}
      <div className="flex flex-col items-center shrink-0" style={{ width: 20 }}>
        <div
          className="w-4 h-4 rounded-full border-2 border-white/20 z-10 mt-0.5 transition-all"
          style={{
            background: dotColor,
            boxShadow: isActive ? `0 0 0 4px ${dotColor}33` : undefined,
          }}
        />
        {!isLast && (
          <div
            className="w-0.5 h-6 mt-0.5"
            style={{ background: isPassed ? "#4ade80" : "rgba(255,255,255,0.12)" }}
          />
        )}
      </div>

      {/* Stop info */}
      <div className="flex-1 flex items-center justify-between pb-1">
        <div>
          <p className={`text-sm font-semibold ${isActive ? "text-yellow-400" : isPassed ? "text-white/50 line-through" : "text-white"}`}>
            {stop.name}
          </p>
          {(isFirst || isLast) && (
            <span
              className="text-xs font-bold px-1.5 py-0.5 rounded"
              style={{ background: dotColor + "22", color: dotColor }}
            >
              {isFirst ? "Origin" : "Destination"}
            </span>
          )}
        </div>
        <p className={`text-xs font-mono ${isActive ? "text-yellow-400 font-bold" : isPassed ? "text-white/30 line-through" : "text-white/60"}`}>
          {stop.arrivalTime}
        </p>
      </div>
    </div>
  );
}
