"use client";

import Link from "next/link";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { AlertCircle, ArrowLeft, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface PageHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  backHref?: string;
  children?: React.ReactNode;
}

/** Consistent portal page heading with an optional actions slot. */
export function PageHeader({ title, subtitle, backHref, children }: PageHeaderProps) {
  const { isOnline, queueCount } = useOfflineQueue();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 flex items-center gap-3">
        {backHref && (
          <Button asChild variant="outline" size="icon" className="shrink-0 rounded-xl" aria-label="Back">
            <Link href={backHref}><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
        )}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
            {!isOnline && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
                <AlertCircle className="h-3 w-3" />
                Offline
                {queueCount > 0 && ` (${queueCount} pending)`}
              </span>
            )}
            {isOnline && queueCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-info/30 bg-info/10 px-2 py-0.5 text-xs font-medium text-info">
                <RefreshCcw className="h-3 w-3 animate-spin" />
                Syncing {queueCount} changes...
              </span>
            )}
          </div>
          {subtitle && <div className="mt-1 text-sm text-muted-foreground">{subtitle}</div>}
        </div>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{children}</div>}
    </div>
  );
}
