"use client";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card } from "@/components/ui/card";
import { Building2, Car, MapPin, Navigation } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";

// Standardizing visual icons across map space
function createLucideIcon(lucideComponent: React.ReactNode, colorClass: string) {
  const markup = renderToStaticMarkup(
    <div className={`w-8 h-8 rounded-full ${colorClass} flex items-center justify-center border-2 border-white shadow-md text-white animate-in zoom-in-50`}>
      {lucideComponent}
    </div>
  );
  return new L.DivIcon({
    html: markup,
    className: "custom-div-icon",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
}

const icons = {
  FACILITY: createLucideIcon(<Building2 className="w-4 h-4" />, "bg-emerald-600"),
  VEHICLE: createLucideIcon(<Car className="w-4 h-4" />, "bg-indigo-600"),
  TECH_LOCATION: createLucideIcon(<Navigation className="w-4 h-4 rotate-45" />, "bg-red-500"),
  DEFAULT: createLucideIcon(<MapPin className="w-4 h-4" />, "bg-slate-600")
};

interface MapPoint {
  id: string;
  type: string;
  lat: number;
  lng: number;
  label: string;
  tech?: string;
  status: string;
}

export default function LiveMap() {
  const [points, setPoints] = useState<MapPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPoints = async () => {
      try {
        const res = await fetch("/api/admin/live-geo-ledger");
        if (res.ok) {
          const data = await res.json();
          setPoints(data);
        }
      } catch (err) {
        console.error("Failed map fetch", err);
      }
      setIsLoading(false);
    };

    loadPoints();
    // Refresh frequency
    const intv = setInterval(loadPoints, 30000); // 30sec refreshes
    return () => clearInterval(intv);
  }, []);

  // Center focus default: Accra, Ghana (typical project locale based on domain context)
  const defaultCenter: [number, number] = [5.6037, -0.1870];

  return (
    <Card className="w-full h-[450px] overflow-hidden rounded-3xl relative shadow-2xl border-border/50 bg-muted/10 flex items-center justify-center">
      {isLoading ? (
        <div className="flex items-center gap-3 font-black uppercase tracking-widest text-muted-foreground/40 text-xs animate-pulse">
          <Navigation className="w-4 h-4 animate-spin" />
          Loading Command Deck...
        </div>
      ) : (
        <MapContainer 
          center={defaultCenter} 
          zoom={12} 
          scrollWheelZoom={false}
          style={{ height: "100%", width: "100%", zIndex: 1 }}
          className="filter grayscale-[10%] opacity-90 hover:grayscale-0 transition-all duration-500"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://cartodb-basemaps-{s}.global.ssl.fastly.net/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          {points.map((p) => {
            const chosenIcon = icons[p.type as keyof typeof icons] || icons.DEFAULT;
            return (
              <Marker key={p.id} position={[p.lat, p.lng]} icon={chosenIcon}>
                <Popup className="custom-leaflet-popup">
                  <div className="font-sans p-1">
                    <h3 className="font-black text-sm leading-none tracking-tight mb-1">{p.label}</h3>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Status: {p.status}</p>
                    {p.tech && <p className="text-[10px] font-bold text-primary mt-1">Tech: {p.tech}</p>}
                  </div>
                </Popup>
              </Marker>
            );
          })}
          <MapCenterFixer points={points} fallback={defaultCenter} />
        </MapContainer>
      )}

      {/* Overlays */}
      <div className="absolute bottom-4 right-4 z-[1000] flex flex-col gap-2 bg-background/90 backdrop-blur-md px-3 py-2 rounded-xl border border-border/60 shadow-lg text-[10px] font-black uppercase tracking-widest">
        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-600"></div> Facility Request</div>
        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-indigo-600"></div> Vehicle Service</div>
        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500"></div> Technician</div>
      </div>
    </Card>
  );
}

// Utility helper component that listens to points array and auto-fits boundaries if markers exist
function MapCenterFixer({ points, fallback }: { points: MapPoint[], fallback: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      try {
        const group = L.featureGroup(points.map(p => L.marker([p.lat, p.lng])));
        map.fitBounds(group.getBounds().pad(0.2)); // fit viewport with 20% padding
      } catch (e) {
        console.warn("Map center fit failure", e);
      }
    }
  }, [points, map]);
  return null;
}
