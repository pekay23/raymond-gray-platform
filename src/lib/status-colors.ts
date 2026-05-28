/**
 * Shared status color mappings for Inquiry and VehicleBooking statuses.
 *
 * Inquiry statuses:  PENDING → ASSIGNED → IN_PROGRESS → RESOLVED
 * Vehicle statuses:  NEW → BOOKED → QUOTED → APPROVED → IN_PROGRESS → COMPLETED → INVOICED → PAID
 */

export type StatusStyle = {
  bg: string;
  text: string;
  border: string;
  dot: string;
};

const STATUS_MAP: Record<string, StatusStyle> = {
  // Not started
  PENDING:     { bg: "bg-slate-500/10",  text: "text-slate-500",  border: "border-slate-500/30",  dot: "bg-slate-400" },
  NEW:         { bg: "bg-slate-500/10",  text: "text-slate-500",  border: "border-slate-500/30",  dot: "bg-slate-400" },
  OPEN:        { bg: "bg-slate-500/10",  text: "text-slate-500",  border: "border-slate-500/30",  dot: "bg-slate-400" },

  // Awaiting action
  BOOKED:      { bg: "bg-violet-500/10", text: "text-violet-500", border: "border-violet-500/30", dot: "bg-violet-400" },
  QUOTED:      { bg: "bg-indigo-500/10", text: "text-indigo-500", border: "border-indigo-500/30", dot: "bg-indigo-400" },
  APPROVED:    { bg: "bg-cyan-500/10",   text: "text-cyan-500",   border: "border-cyan-500/30",   dot: "bg-cyan-400" },
  ASSIGNED:    { bg: "bg-blue-500/10",   text: "text-blue-500",   border: "border-blue-500/30",   dot: "bg-blue-400" },

  // In progress
  IN_PROGRESS: { bg: "bg-amber-500/10",  text: "text-amber-500",  border: "border-amber-500/30",  dot: "bg-amber-400" },
  ON_HOLD:     { bg: "bg-orange-500/10", text: "text-orange-500", border: "border-orange-500/30", dot: "bg-orange-400" },

  // Done / positive
  RESOLVED:    { bg: "bg-emerald-500/10", text: "text-emerald-500", border: "border-emerald-500/30", dot: "bg-emerald-400" },
  COMPLETED:   { bg: "bg-emerald-500/10", text: "text-emerald-500", border: "border-emerald-500/30", dot: "bg-emerald-400" },

  // Billing
  INVOICED:    { bg: "bg-orange-500/10",  text: "text-orange-500",  border: "border-orange-500/30",  dot: "bg-orange-400" },
  PAID:        { bg: "bg-green-500/10",   text: "text-green-500",   border: "border-green-500/30",   dot: "bg-green-400" },

  // User Life cycle specific overrides
  SUSPENDED:   { bg: "bg-red-500/10",     text: "text-red-500",     border: "border-red-500/30",     dot: "bg-red-500" },
  CANCELLED:   { bg: "bg-red-500/10",     text: "text-red-500",     border: "border-red-500/30",     dot: "bg-red-500" },
};

const FALLBACK: StatusStyle = {
  bg: "bg-muted/10", text: "text-muted-foreground", border: "border-border", dot: "bg-muted-foreground",
};

/** Get Tailwind class strings for a given status. */
export function getStatusStyle(status: string | null | undefined): StatusStyle {
  return STATUS_MAP[(status ?? "PENDING").toUpperCase()] ?? FALLBACK;
}

/** Get the combined badge class string for a status. */
export function statusBadgeClasses(status: string | null | undefined): string {
  const s = getStatusStyle(status);
  return `${s.bg} ${s.text} ${s.border}`;
}

/** Human-readable label. */
export function statusLabel(status: string | null | undefined): string {
  return (status ?? "PENDING").replace(/_/g, " ");
}

/* ── Role colors ── */

const ROLE_MAP: Record<string, StatusStyle> = {
  SUPER_ADMIN: { bg: "bg-red-500/10",    text: "text-red-400",    border: "border-red-500/20",    dot: "bg-red-400" },
  ADMIN:       { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20", dot: "bg-purple-400" },
  STAFF:       { bg: "bg-teal-500/10",   text: "text-teal-400",   border: "border-teal-500/20",   dot: "bg-teal-400" },
  TECHNICIAN:  { bg: "bg-blue-500/10",   text: "text-blue-400",   border: "border-blue-500/20",   dot: "bg-blue-400" },
  CLIENT:      { bg: "bg-primary/10",    text: "text-primary",    border: "border-primary/20",    dot: "bg-primary" },
};

/** Get Tailwind class strings for a given role. */
export function getRoleStyle(role: string | null | undefined): StatusStyle {
  return ROLE_MAP[(role ?? "CLIENT").toUpperCase()] ?? FALLBACK;
}

/** Get the combined badge class string for a role. */
export function roleBadgeClasses(role: string | null | undefined): string {
  const s = getRoleStyle(role);
  return `${s.bg} ${s.text} ${s.border}`;
}
