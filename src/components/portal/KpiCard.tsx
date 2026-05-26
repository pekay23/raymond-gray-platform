import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "default" | "accent" | "success" | "warning" | "danger" | "info";

const toneClasses: Record<Tone, string> = {
  default: "bg-muted text-muted-foreground",
  accent: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-destructive/10 text-destructive",
  info: "bg-info/10 text-info",
};

export interface KpiCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  hint?: string;
  tone?: Tone;
  href?: string;
  className?: string;
}

/** Compact, brand-aligned metric tile used across portal dashboards. */
export function KpiCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "default",
  href,
  className,
}: KpiCardProps) {
  const inner = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        {Icon && (
          <span
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-lg",
              toneClasses[tone]
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-3 font-(family-name:--portal-display) text-3xl font-bold tracking-tight tabular-nums text-foreground">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </>
  );

  const base =
    "block rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors min-w-0 overflow-hidden";

  return href ? (
    <Link href={href} className={cn(base, "hover:border-primary/40", className)}>
      {inner}
    </Link>
  ) : (
    <div className={cn(base, className)}>{inner}</div>
  );
}
