/**
 * Realtime event vocabulary + a serverless-friendly broadcast publisher.
 *
 * Neon/Prisma writes stay the source of truth; after a write, a route calls
 * `publishEvent(...)` so subscribed browsers patch the affected card instead
 * of polling or reloading. Uses Supabase Realtime's REST broadcast endpoint
 * (no socket needed in a serverless function). No-ops without env config.
 */

/** Shared channel names. */
export const CHANNELS = {
  ops: "rg-ops", // global ops feed (admin dashboards)
  techPresence: "rg-tech-presence", // live technician location (presence)
} as const;

export type RealtimeEvent =
  | "task:created"
  | "task:updated"
  | "job:assigned"
  | "job:status"
  | "inquiry:new"
  | "booking:new"
  | "notification:new";

export async function publishEvent(
  channel: string,
  event: RealtimeEvent,
  payload: Record<string, unknown> = {}
): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return; // graceful no-op until Supabase is configured

  try {
    await fetch(`${url}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        messages: [{ topic: channel, event, payload }],
      }),
    });
  } catch {
    // best-effort: realtime delivery is non-critical to the write
  }
}
