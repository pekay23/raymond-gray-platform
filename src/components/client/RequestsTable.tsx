"use client";

import { format } from "date-fns";
import { Clock, ArrowRight } from "lucide-react";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";

interface Request {
  id: number | string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string;
  status: string | null;
  createdAt: Date;
  latitude: number | null;
  longitude: number | null;
}

function StatusBadge({ status }: { status: string | null }) {
  return (
    <span className={`inline-flex items-center text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border ${statusBadgeClasses(status)}`}>
      {statusLabel(status)}
    </span>
  );
}

export function RequestsTable({ requests }: { requests: Request[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {requests.map((req) => (
        <Link
          key={req.id}
          href={`/client/requests/${req.id}`}
          className="group flex flex-col gap-2.5 p-4 rounded-xl border border-border/50 bg-card hover:border-primary/30 hover:bg-muted/20 transition-all shadow-sm overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="min-w-0 shrink">
              <StatusBadge status={req.status} />
            </div>
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0 whitespace-nowrap">
              <Clock className="w-3 h-3" />
              {format(new Date(req.createdAt), "MMM d")}
            </span>
          </div>

          <p className="text-sm text-foreground line-clamp-3 leading-relaxed wrap-break-word overflow-wrap-anywhere">
            {req.message}
          </p>

          <div className="flex items-center justify-between mt-1 pt-2 border-t border-border/30 min-w-0">
            <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[160px]">
              #{typeof req.id === "number" ? req.id : req.id.slice(-8)}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary group-hover:translate-x-0.5 transition-transform shrink-0">
              View <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
