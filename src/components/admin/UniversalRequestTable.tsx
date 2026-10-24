"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Search, Loader2, RefreshCcw, Eye, Filter, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmModal } from "@/components/ConfirmModal";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";

export interface UniversalRequestData {
  id: string;
  ref: string;
  sourceDomain: string;
  formType: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  status: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

interface UniversalRequestTableProps {
  data: UniversalRequestData[];
  isLoading: boolean;
  onRefresh: () => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, newStatus: string) => void;
}

// Helper to convert camelCase to Title Case
function toTitleCase(str: string) {
  const result = str.replace(/([A-Z])/g, " $1");
  return result.charAt(0).toUpperCase() + result.slice(1);
}

export function UniversalRequestTable({ data, isLoading, onRefresh, onDelete, onStatusChange }: UniversalRequestTableProps) {
  const [selectedRequest, setSelectedRequest] = useState<UniversalRequestData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const statuses = ["ALL", "NEW", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

  return (
    <div className="space-y-4">
      {isLoading ? (
        <div className="p-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading Requests...</p>
        </div>
      ) : data.length === 0 ? (
        <Card className="rounded-3xl p-20 text-center">
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Search className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No Requests Found</h3>
          <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">There are no records matching your criteria.</p>
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden flex flex-col">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table className="min-w-[1000px]">
              <TableHeader>
                <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                  <TableHead className="p-5 pl-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Ref ID</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Customer</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Source / Type</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Date</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Status</TableHead>
                  <TableHead className="p-5 pr-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((req) => (
                  <TableRow 
                    key={req.id} 
                    className="group hover:bg-muted/30 cursor-pointer transition-colors"
                    onClick={() => setSelectedRequest(req)}
                  >
                    <TableCell className="p-5">
                      <span className="font-mono font-black text-foreground text-xs tracking-tighter bg-muted/50 px-2 py-1 rounded-lg">
                        {req.ref}
                      </span>
                    </TableCell>
                    <TableCell className="p-5">
                      <div className="font-bold text-foreground text-sm tracking-tight">{req.customerName}</div>
                      <div className="text-[10px] text-muted-foreground opacity-80">{req.customerEmail || req.customerPhone || "No contact"}</div>
                    </TableCell>
                    <TableCell className="p-5">
                      <div className="font-bold text-foreground text-sm tracking-tight">{req.sourceDomain}</div>
                      <div className="text-[10px] font-black text-muted-foreground tracking-widest uppercase opacity-60 mt-0.5">{req.formType}</div>
                    </TableCell>
                    <TableCell className="p-5 text-xs font-bold text-muted-foreground tabular-nums opacity-60 whitespace-nowrap">
                      {format(new Date(req.createdAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="p-5">
                      <span className={`inline-flex px-2.5 py-1 text-[10px] font-black rounded-lg border uppercase tracking-widest shadow-sm ${statusBadgeClasses(req.status)}`}>
                        {statusLabel(req.status)}
                      </span>
                    </TableCell>
                    <TableCell className="p-5">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="rounded-xl hover:text-primary hover:bg-primary/10"
                          onClick={(e) => { e.stopPropagation(); setSelectedRequest(req); }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {onDelete && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => { e.stopPropagation(); setDeleteTarget(req.id); }}
                            className="rounded-xl hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden p-4 space-y-4">
            {data.map((req) => (
              <div 
                key={req.id} 
                className="block bg-muted/10 rounded-2xl p-5 border border-border/50 hover:border-primary/20 hover:bg-muted/30 transition-colors relative overflow-hidden cursor-pointer"
                onClick={() => setSelectedRequest(req)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="font-mono font-black text-foreground/60 text-[10px] tracking-tighter bg-muted/50 px-2 py-1 rounded-md mb-1 inline-block">
                      {req.ref}
                    </span>
                    <div className="font-bold text-base tracking-tight text-foreground mt-1">{req.customerName}</div>
                    <div className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      {req.sourceDomain}
                    </div>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 text-[9px] font-black rounded-full border uppercase tracking-widest ${statusBadgeClasses(req.status)}`}>
                    {statusLabel(req.status)}
                  </span>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-border/30">
                  <span className="text-[10px] font-bold text-muted-foreground opacity-60">
                    {format(new Date(req.createdAt), "MMM d, yyyy")}
                  </span>
                  <div className="flex gap-2">
                    {onDelete && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="w-8 h-8 rounded-lg text-destructive hover:bg-destructive/10"
                        onClick={(e) => { e.stopPropagation(); setDeleteTarget(req.id); }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Slide-out Sheet for Details */}
      <Sheet open={selectedRequest !== null} onOpenChange={(open) => { if (!open) setSelectedRequest(null); }}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-2xl font-bold tracking-tight">Request Details</SheetTitle>
            <SheetDescription>
              {selectedRequest?.ref} • {selectedRequest?.sourceDomain}
            </SheetDescription>
          </SheetHeader>

          {selectedRequest && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-muted/30 p-4 rounded-xl border border-border/50">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Status</p>
                  {onStatusChange ? (
                    <Select
                      value={selectedRequest.status}
                      onValueChange={(val) => {
                        onStatusChange(selectedRequest.id, val);
                        setSelectedRequest({ ...selectedRequest, status: val });
                      }}
                    >
                      <SelectTrigger className="h-8 text-xs font-bold w-[140px]">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        {statuses.map(s => s !== "ALL" && (
                          <SelectItem key={s} value={s} className="text-xs font-bold">
                            {statusLabel(s)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="font-bold mt-1">{statusLabel(selectedRequest.status)}</p>
                  )}
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Date</p>
                  <p className="font-bold mt-1 text-right">{format(new Date(selectedRequest.createdAt), "PPp")}</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground border-b border-border/50 pb-2 mb-4">Customer Info</h4>
                <dl className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-[10px] uppercase font-bold text-muted-foreground opacity-70">Name</dt>
                    <dd className="text-sm font-medium mt-1">{selectedRequest.customerName}</dd>
                  </div>
                  {selectedRequest.customerEmail && (
                    <div>
                      <dt className="text-[10px] uppercase font-bold text-muted-foreground opacity-70">Email</dt>
                      <dd className="text-sm font-medium mt-1 break-all">{selectedRequest.customerEmail}</dd>
                    </div>
                  )}
                  {selectedRequest.customerPhone && (
                    <div>
                      <dt className="text-[10px] uppercase font-bold text-muted-foreground opacity-70">Phone</dt>
                      <dd className="text-sm font-medium mt-1">{selectedRequest.customerPhone}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div>
                <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground border-b border-border/50 pb-2 mb-4">Form Data</h4>
                <dl className="space-y-4">
                  {Object.entries(selectedRequest.payload || {}).map(([key, value]) => (
                    <div key={key} className="bg-card p-3 rounded-xl border border-border/50">
                      <dt className="text-[10px] uppercase font-bold text-muted-foreground opacity-70 mb-1">{toTitleCase(key)}</dt>
                      <dd className="text-sm font-medium break-words">
                        {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                      </dd>
                    </div>
                  ))}
                  {(!selectedRequest.payload || Object.keys(selectedRequest.payload).length === 0) && (
                    <p className="text-sm text-muted-foreground italic">No additional form data provided.</p>
                  )}
                </dl>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation */}
      {onDelete && (
        <ConfirmModal
          isOpen={deleteTarget !== null}
          title="Delete Request"
          message="This will permanently delete this universal request record. This action cannot be undone."
          variant="danger"
          confirmText="Delete"
          onConfirm={() => {
            if (deleteTarget) onDelete(deleteTarget);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
