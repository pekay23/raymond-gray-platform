import Link from "next/link";
import { cn } from "@/lib/utils";

import { LucideIcon } from "lucide-react";

export interface SectionCardProps {
  title?: string;
  description?: string;
  action?: { label: string; href: string };
  icon?: LucideIcon;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

/** Titled panel wrapper for dashboard/list sections. */
export function SectionCard({
  title,
  description,
  action,
  icon: Icon,
  className,
  bodyClassName,
  children,
}: SectionCardProps) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card shadow-sm min-w-0 overflow-hidden", className)}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-4 border-b border-border/60 px-5 py-4">
          <div className="flex items-center gap-2 min-w-0">
            {Icon && <Icon className="size-4 text-muted-foreground" />}
            <div>
              {title && <h2 className="text-sm font-bold text-foreground">{title}</h2>}
              {description && (
                <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
              )}
            </div>
          </div>
          {action && (
            <Link
              href={action.href}
              className="shrink-0 text-xs font-bold text-primary hover:underline"
            >
              {action.label}
            </Link>
          )}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
