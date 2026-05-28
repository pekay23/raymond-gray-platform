import { TaskPriority, TaskStatus } from "@/generated/prisma/client";

export type SLAStatus = "ON_TRACK" | "AT_RISK" | "BREACHED" | "COMPLETED";

// Define the target response/resolution times in milliseconds for each priority
export const SLA_TARGETS: Record<TaskPriority, number> = {
  URGENT: 2 * 60 * 60 * 1000,      // 2 hours
  HIGH: 24 * 60 * 60 * 1000,     // 24 hours
  MEDIUM: 48 * 60 * 60 * 1000,   // 48 hours
  LOW: 7 * 24 * 60 * 60 * 1000,  // 7 days
};

/**
 * Calculate the SLA deadline based on the task's creation time and priority.
 */
export function getSLADeadline(createdAt: Date, priority: TaskPriority): Date {
  const targetMs = SLA_TARGETS[priority];
  return new Date(createdAt.getTime() + targetMs);
}

/**
 * Determine the current SLA status of a task.
 */
export function getSLAStatus(
  createdAt: Date,
  priority: TaskPriority,
  status: TaskStatus,
  completedAt: Date | null
): SLAStatus {
  // If the task is completed, we could check if it breached *before* completion.
  // For now, if it's completed, we just mark it as COMPLETED.
  if (status === "COMPLETED") {
    return "COMPLETED";
  }

  const deadline = getSLADeadline(createdAt, priority);
  const now = new Date();
  
  if (now > deadline) {
    return "BREACHED";
  }

  // Define "AT_RISK" as having less than 20% of the original time remaining.
  const targetMs = SLA_TARGETS[priority];
  const remainingMs = deadline.getTime() - now.getTime();
  
  if (remainingMs < targetMs * 0.2) {
    return "AT_RISK";
  }

  return "ON_TRACK";
}

/**
 * Format remaining time for display (e.g., "2h 15m remaining" or "Overdue by 1h")
 */
export function formatSLARemainingTime(createdAt: Date, priority: TaskPriority, status: TaskStatus): string {
  if (status === "COMPLETED") {
    return "Completed";
  }

  const deadline = getSLADeadline(createdAt, priority);
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  const isOverdue = diffMs < 0;
  const absMs = Math.abs(diffMs);

  const days = Math.floor(absMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((absMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((absMs / 1000 / 60) % 60);

  let timeString = "";
  if (days > 0) timeString += `${days}d `;
  if (hours > 0) timeString += `${hours}h `;
  if (minutes > 0 || timeString === "") timeString += `${minutes}m`;

  return isOverdue ? `Overdue by ${timeString.trim()}` : `${timeString.trim()} remaining`;
}

/**
 * Get styling for SLA badges/indicators
 */
export function getSLAStyle(slaStatus: SLAStatus): { color: string; bg: string; text: string } {
  switch (slaStatus) {
    case "ON_TRACK":
      return { color: "text-emerald-700 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/30", text: "On Track" };
    case "AT_RISK":
      return { color: "text-amber-700 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30", text: "At Risk" };
    case "BREACHED":
      return { color: "text-red-700 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30", text: "Breached" };
    case "COMPLETED":
      return { color: "text-gray-700 dark:text-gray-400", bg: "bg-gray-50 dark:bg-gray-900/30", text: "Resolved" };
  }
}

/**
 * Generate notification title and message based on the SLA status change.
 */
export function generateSLANotificationContent(
  slaStatus: SLAStatus,
  taskRef: string,
  taskTitle: string
): { title: string; message: string } | null {
  if (slaStatus === "AT_RISK") {
    return {
      title: "Task At Risk of SLA Breach",
      message: `Task ${taskRef} (${taskTitle}) is nearing its SLA deadline. Please take action soon.`,
    };
  }
  if (slaStatus === "BREACHED") {
    return {
      title: "Task SLA Breached",
      message: `Task ${taskRef} (${taskTitle}) has breached its SLA deadline. Immediate action required.`,
    };
  }
  return null;
}
