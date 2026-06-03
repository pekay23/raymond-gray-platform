/**
 * Web Push (VAPID) helper.
 *
 * Sends browser/desktop/mobile push notifications to a user's registered
 * `PushSubscription`s. Everything here is best-effort and **gracefully no-ops
 * when VAPID keys are not configured**, so the rest of the app works with no keys.
 *
 * VAPID keys live in env (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`,
 * `VAPID_SUBJECT`). Generate a pair with:
 *   node -e "console.log(require('web-push').generateVAPIDKeys())"
 */
import webpush from "web-push";
import { prisma } from "@/lib/prisma";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT || "mailto:admin@raymond-gray.org";

let configured = false;
if (publicKey && privateKey) {
  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    configured = true;
  } catch (error) {
    console.warn("[Push] Failed to configure VAPID details:", error);
  }
}

/** True when VAPID keys are present and web-push is ready to send. */
export function isPushConfigured(): boolean {
  return configured;
}

/** The public VAPID key the browser needs to create a subscription. */
export function getVapidPublicKey(): string | null {
  return publicKey ?? null;
}

export interface PushPayload {
  title: string;
  body?: string;
  /** Relative URL opened when the notification is clicked. */
  url?: string;
  /** Coalesces notifications of the same kind so they replace each other. */
  tag?: string;
  icon?: string;
  badge?: string;
}

/**
 * Send a push notification to every subscription belonging to `userId`.
 * Dead subscriptions (HTTP 404/410) are pruned automatically.
 * Returns the number of notifications successfully delivered.
 */
export async function sendPushToUser(
  userId: string,
  payload: PushPayload
): Promise<number> {
  if (!configured) return 0;

  const subscriptions = await prisma.pushSubscription.findMany({
    where: { userId },
  });
  if (subscriptions.length === 0) return 0;

  const body = JSON.stringify({
    title: payload.title,
    body: payload.body ?? "",
    url: payload.url ?? "/",
    tag: payload.tag,
    icon: payload.icon ?? "/android-chrome-192x192.png",
    badge: payload.badge ?? "/favicon-32x32.png",
  });

  let delivered = 0;
  const staleEndpoints: string[] = [];

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          body
        );
        delivered++;
      } catch (error) {
        const statusCode =
          typeof error === "object" && error !== null && "statusCode" in error
            ? (error as { statusCode?: number }).statusCode
            : undefined;
        // 404 Not Found / 410 Gone => subscription is dead, drop it.
        if (statusCode === 404 || statusCode === 410) {
          staleEndpoints.push(sub.endpoint);
        } else {
          console.warn("[Push] Send failed for endpoint:", statusCode ?? error);
        }
      }
    })
  );

  if (staleEndpoints.length > 0) {
    await prisma.pushSubscription
      .deleteMany({ where: { endpoint: { in: staleEndpoints } } })
      .catch((err) => console.warn("[Push] Failed to prune stale subs:", err));
  }

  return delivered;
}

/** Send the same push payload to many users (best-effort, parallel). */
export async function sendPushToUsers(
  userIds: string[],
  payload: PushPayload
): Promise<number> {
  if (!configured || userIds.length === 0) return 0;
  const counts = await Promise.all(
    userIds.map((id) => sendPushToUser(id, payload))
  );
  return counts.reduce((sum, n) => sum + n, 0);
}
