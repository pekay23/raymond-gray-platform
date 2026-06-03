/**
 * Central notification helper.
 *
 * Creates the in-app `Notification` row AND fires a best-effort web push to the
 * user's subscribed devices. Use this instead of calling
 * `prisma.notification.create` directly so every notification can reach the
 * browser/desktop/mobile too.
 *
 * Push is awaited (so it completes on serverless) but never throws — a push
 * failure must not break the originating request.
 */
import { prisma } from "@/lib/prisma";
import { sendPushToUser } from "@/lib/push";

export type NotificationType = "TASK" | "CONFIRMATION" | "REQUEST" | "SYSTEM";

export interface NotifyInput {
  userId: string;
  type: NotificationType;
  title: string;
  message?: string;
  link?: string;
  /** Set false to create the in-app notification without a browser push. */
  push?: boolean;
}

export async function notifyUser(input: NotifyInput) {
  const notification = await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      link: input.link,
    },
  });

  if (input.push !== false) {
    try {
      await sendPushToUser(input.userId, {
        title: input.title,
        body: input.message,
        url: input.link ?? "/",
        tag: notification.id,
      });
    } catch (error) {
      console.warn("[Notify] Push delivery failed:", error);
    }
  }

  return notification;
}

/** Send the same notification to many users (e.g. all admins). */
export async function notifyUsers(
  userIds: string[],
  input: Omit<NotifyInput, "userId">
) {
  await Promise.all(userIds.map((userId) => notifyUser({ ...input, userId })));
}
