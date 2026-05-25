"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

/**
 * Subscribe to broadcast events on a Supabase Realtime channel and invoke
 * `onEvent(event, payload)` for each message. Lets dashboards refresh the
 * affected card without a full page reload. No-ops without Supabase env.
 */
export function useRealtimeChannel(
  channel: string,
  onEvent: (event: string, payload: Record<string, unknown>) => void
) {
  const cbRef = useRef(onEvent);
  useEffect(() => {
    cbRef.current = onEvent;
  }, [onEvent]);
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;

    let ch: RealtimeChannel | null = null;
    try {
      const supabase = createClient();
      ch = supabase
        .channel(channel, { config: { broadcast: { self: false } } })
        .on("broadcast", { event: "*" }, (msg) => {
          cbRef.current(
            (msg.event as string) ?? "",
            (msg.payload ?? {}) as Record<string, unknown>
          );
        })
        .subscribe();
    } catch {
      // realtime is non-critical — ignore connection errors
    }

    return () => {
      ch?.unsubscribe();
    };
  }, [channel]);
}
