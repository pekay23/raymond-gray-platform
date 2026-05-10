"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ChevronDown, ChevronRight, Clock, MapPin, Phone, Mail, ArrowRight } from "lucide-react";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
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
    <span className={`inline-flex items-center text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${statusBadgeClasses(status)}`}>
      {statusLabel(status)}
    </span>
  );
}

function RequestRow({ req }: { req: Request }) {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible open={open} onOpenChange={setOpen} asChild>
      <TableBody>
        <CollapsibleTrigger asChild>
          <TableRow className="cursor-pointer hover:bg-muted/50 transition-colors">
            <TableCell className="text-xs text-muted-foreground whitespace-nowrap w-32">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3 h-3 shrink-0" />
                {format(new Date(req.createdAt), "MMM d, yyyy")}
              </span>
            </TableCell>
            <TableCell className="w-32">
              <StatusBadge status={req.status} />
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              <span className="line-clamp-1 italic">&quot;{req.message}&quot;</span>
            </TableCell>
            <TableCell className="w-8 text-right">
              {open ? (
                <ChevronDown className="w-4 h-4 text-muted-foreground ml-auto" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
              )}
            </TableCell>
          </TableRow>
        </CollapsibleTrigger>

        <CollapsibleContent asChild>
          <tr className="bg-muted/10 border-b border-border">
            <td colSpan={4} className="p-4 md:p-5">
              <div className="space-y-4">
                {/* Full message */}
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Message</p>
                  <p className="text-sm text-foreground leading-relaxed italic">&quot;{req.message}&quot;</p>
                </div>

                {/* Meta info layout */}
                <div className="flex flex-wrap gap-x-6 gap-y-4 pt-3 border-t border-border/50">
                  {req.name && (
                    <div className="min-w-[120px]">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Name</p>
                      <p className="text-sm font-medium text-foreground">{req.name}</p>
                    </div>
                  )}

                  {req.email && (
                    <div className="min-w-[120px]">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> Email
                      </p>
                      <p className="text-sm font-medium text-foreground">{req.email}</p>
                    </div>
                  )}

                  {req.phone && (
                    <div className="min-w-[120px]">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> Phone
                      </p>
                      <p className="text-sm font-medium text-foreground">{req.phone}</p>
                    </div>
                  )}

                  {req.latitude && req.longitude && (
                    <div className="min-w-[120px]">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Location
                      </p>
                      <p className="text-sm font-medium text-foreground">
                        {req.latitude.toFixed(4)}, {req.longitude.toFixed(4)}
                      </p>
                    </div>
                  )}

                  <div className="min-w-[140px]">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Date Submitted</p>
                    <p className="text-sm font-medium text-foreground">
                      {format(new Date(req.createdAt), "PPP 'at' p")}
                    </p>
                  </div>

                  <div className="min-w-[120px]">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Reference ID</p>
                    <p className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded w-fit">{req.id}</p>
                  </div>
                </div>

                {/* View full details link */}
                <div className="pt-3 border-t border-border/50">
                  <Link
                    href={`/client/requests/${req.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    View full details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </td>
          </tr>
        </CollapsibleContent>
      </TableBody>
    </Collapsible>
  );
}

export function RequestsTable({ requests }: { requests: Request[] }) {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-32">Date</TableHead>
            <TableHead className="w-32">Status</TableHead>
            <TableHead>Message</TableHead>
            <TableHead className="w-8" />
          </TableRow>
        </TableHeader>
          {requests.map((req) => (
            <RequestRow key={req.id} req={req} />
          ))}
      </Table>
    </div>
  );
}
