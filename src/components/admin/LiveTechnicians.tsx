"use client";

import { MapPin, Activity } from "lucide-react";
import { usePresence } from "@/hooks/usePresence";
import { CHANNELS } from "@/lib/realtime/events";

/** Admin live panel — technicians currently sharing their location (Supabase Presence). */
export function LiveTechnicians() {
  const peers = usePresence(CHANNELS.techPresence, null);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
          <Activity className="h-4 w-4 text-primary" /> Live technicians
        </h2>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-success">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" /> {peers.length} online
        </span>
      </div>
      {peers.length === 0 ? (
        <p className="py-4 text-center text-xs text-muted-foreground">No technicians sharing location right now.</p>
      ) : (
        <div className="space-y-2">
          {peers.map((p) => (
            <div key={p.key} className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-2">
              <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                <MapPin className="h-4 w-4 text-primary" /> {p.name ?? "Technician"}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {typeof p.lat === "number" ? p.lat.toFixed(4) : "—"}, {typeof p.lng === "number" ? p.lng.toFixed(4) : "—"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
