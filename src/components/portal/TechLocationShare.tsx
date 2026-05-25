"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { usePresence } from "@/hooks/usePresence";
import { CHANNELS } from "@/lib/realtime/events";

/**
 * Shares the signed-in technician's live location on the presence channel while
 * mounted (e.g. on the technician dashboard). Admins see it on the live panel.
 * Silent if the browser denies/locks geolocation.
 */
export function TechLocationShare({ userId, name }: { userId: string; name: string }) {
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      const timer = setTimeout(() => setDenied(true), 0);
      return () => clearTimeout(timer);
    }
    const id = navigator.geolocation.watchPosition(
      (p) => setPos({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setDenied(true),
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  usePresence(CHANNELS.techPresence, pos ? { key: userId, name, lat: pos.lat, lng: pos.lng } : null);

  if (denied) return null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-success">
      <MapPin className="h-3 w-3" /> {pos ? "Sharing location" : "Locating…"}
    </span>
  );
}
