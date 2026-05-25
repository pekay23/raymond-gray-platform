"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

export interface PresencePoint {
  key: string;
  name?: string;
  lat?: number;
  lng?: number;
  jobId?: string;
  updatedAt?: number;
}

/**
 * Live presence on a channel — used for technician location tracking.
 * Pass `self` (a technician sharing their position) to broadcast; pass null
 * (an admin watching the map) to only observe. Returns everyone present.
 * No-ops without Supabase env.
 */
export function usePresence(
  channelName: string,
  self?: Omit<PresencePoint, "updatedAt"> | null
) {
  const [peers, setPeers] = useState<PresencePoint[]>([]);
  const channelRef = useRef<RealtimeChannel | null>(null);

  // Subscribe once per channel + identity.
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    let active = true;

    try {
      const supabase = createClient();
      const channel = supabase.channel(channelName, {
        config: { presence: { key: self?.key ?? "observer" } },
      });
      channel
        .on("presence", { event: "sync" }, () => {
          if (!active) return;
          const state = channel.presenceState<PresencePoint>();
          setPeers(Object.values(state).flat() as PresencePoint[]);
        })
        .subscribe((status) => {
          if (status === "SUBSCRIBED" && self) {
            channel.track({ ...self, updatedAt: Date.now() });
          }
        });
      channelRef.current = channel;
    } catch {
      // ignore — presence is non-critical
    }

    return () => {
      active = false;
      channelRef.current?.unsubscribe();
      channelRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelName, self?.key]);

  // Push position updates without re-subscribing.
  useEffect(() => {
    if (!self || !channelRef.current) return;
    channelRef.current.track({ ...self, updatedAt: Date.now() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [self?.lat, self?.lng, self?.jobId, self?.name]);

  return peers;
}
