"use client";

import { useEffect, useState, useCallback } from "react";
import { format } from "date-fns";
import {
  Search,
  Loader2,
  RefreshCcw,
  Trash2,
  Eye,
  MessageCircle,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";

interface SupportRequest {
  id: string;
  ref: string;
  createdAt: string;
  fullName: string;
  email: string | null;
  company: string | null;
  serviceType: string | null;
  status: string;
}

interface PaginatedResponse {
  data: SupportRequest[];
  total: number;
  page: number;
  limit: number;
}

export default function SupportRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const PAGE_LIMIT = 25;

  const fetchRequests = useCallback(
    async (activeSearch: string, activeStatus: string, activePage: number) => {
      setIsLoading(true);
      try {
        const q = new URLSearchParams();
        if (activeSearch.trim()) q.append("search", activeSearch.trim());
        if (activeStatus !== "ALL") q.append("status", activeStatus);
        q.append("page", activePage.toString());
        q.append("limit", PAGE_LIMIT.toString());

        const res = await fetch(`/api/support-services?${q.toString()}`);
        if (res.ok) {
          const payload = (await res.json()) as PaginatedResponse;
          setRequests(payload.data || []);
          setTotalCount(payload.total || 0);
        } else {
          setRequests([]);
          setTotalCount(0);
        }
      } catch {
        // silently handle network/fetch errors
      }
      setIsLoading(false);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRequests(searchTerm, statusFilter, currentPage);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, statusFilter, currentPage, fetchRequests]);

  const manualRefresh = () => fetchRequests(searchTerm, statusFilter, currentPage);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/support-services/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Request deleted");
        manualRefresh();
      } else {
        toast.error("Failed to delete");
      }
    } catch {
      toast.error("Network error");
    }
    setDeleteTarget(null);
  };

  const statuses = ["ALL", "NEW", "IN_PROGRESS", "RESOLVED", "CLOSED"];
  const totalPages = Math.ceil(totalCount / PAGE_LIMIT);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Support Requests</h1>
          <p className="text-muted-foreground font-medium mt-1">
            Inquiries from remotesupport.raymond-gray.org.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input
              type="text"
              placeholder="Search ref, name, email, company..."
              className="pl-10 h-10 rounded-xl"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={manualRefresh}
            disabled={isLoading}
            className="rounded-xl"
            aria-label="Refresh list"
          >
            <RefreshCcw className={`w-5 h-5 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* FILTERS */}
      <div className="flex items-center gap-4 py-2 overflow-x-auto no-scrollbar">
        <div className="bg-card px-3 py-2 rounded-xl border border-border flex items-center gap-2 shrink-0">
          <Filter className="w-3.5 h-3.5 text-muted-foreground opacity-60" />
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mr-2">Status</span>
          <div className="flex gap-1.5">
            {statuses.map((s) => (
              <Button
                key={s}
                variant={statusFilter === s ? "default" : "ghost"}
                size="xs"
                onClick={() => {
                  setStatusFilter(s);
                  setCurrentPage(1);
                }}
                className={`px-3 rounded-lg text-[10px] font-black uppercase tracking-tighter ${
                  statusFilter === s ? "shadow-lg shadow-primary/20 scale-105" : ""
                }`}
              >
                {s.replace("_", " ")}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="p-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading Requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <Card className="rounded-3xl p-20 text-center">
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MessageCircle className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No Requests Found</h3>
          <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">
            Try adjusting your search or active filters.
          </p>
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden flex flex-col">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                  <TableHead className="p-5 pl-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] w-32">Ref</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Customer</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Company</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Type</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Date</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Status</TableHead>
                  <TableHead className="p-5 pr-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((r) => (
                  <TableRow
                    key={r.id}
                    className="group hover:bg-muted/30 cursor-pointer transition-colors"
                    onClick={() => router.push(`/admin/support-requests/${r.id}`)}
                  >
                    <TableCell className="p-5">
                      <span className="font-mono font-black text-foreground text-xs tracking-tighter bg-muted/50 px-2 py-1 rounded-lg">
                        {r.ref}
                      </span>
                    </TableCell>
                    <TableCell className="p-5">
                      <div className="font-bold text-foreground text-sm tracking-tight">{r.fullName}</div>
                      {r.email && <div className="text-[11px] text-muted-foreground">{r.email}</div>}
                    </TableCell>
                    <TableCell className="p-5 text-sm text-foreground/80">{r.company || "—"}</TableCell>
                    <TableCell className="p-5">
                      <span className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-md uppercase text-[10px] font-black tracking-tighter">
                        {r.serviceType || "Inquiry"}
                      </span>
                    </TableCell>
                    <TableCell className="p-5 text-xs font-bold text-muted-foreground tabular-nums opacity-60 whitespace-nowrap">
                      {format(new Date(r.createdAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="p-5">
                      <span className={`inline-flex px-2.5 py-1 text-[10px] font-black rounded-lg border uppercase tracking-widest shadow-sm ${statusBadgeClasses(r.status)}`}>
                        {statusLabel(r.status)}
                      </span>
                    </TableCell>
                    <TableCell className="p-5">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" asChild className="rounded-xl hover:text-primary hover:bg-primary/10" onClick={(e) => e.stopPropagation()}>
                          <Link href={`/admin/support-requests/${r.id}`} aria-label={`Inspect request ${r.ref}`}>
                            <Eye className="w-4 h-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(r.id);
                          }}
                          className="rounded-xl hover:text-destructive hover:bg-destructive/10"
                          aria-label={`Delete request ${r.ref}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile */}
          <div className="md:hidden p-4 space-y-4">
            {requests.map((r) => (
              <div
                key={r.id}
                className="block bg-muted/10 rounded-2xl p-5 border border-border/50 hover:border-primary/20 hover:bg-muted/30 transition-colors cursor-pointer"
                onClick={() => router.push(`/admin/support-requests/${r.id}`)}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="font-mono font-black text-foreground/60 text-[10px] tracking-tighter bg-muted/50 px-2 py-1 rounded-md inline-block">
                      {r.ref}
                    </span>
                    <div className="font-bold text-base tracking-tight text-foreground mt-1">{r.fullName}</div>
                    <div className="text-xs font-medium text-muted-foreground">{r.company || r.email || ""}</div>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 text-[9px] font-black rounded-full border uppercase tracking-widest ${statusBadgeClasses(r.status)}`}>
                    {statusLabel(r.status)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border/30">
                  <span className="text-[10px] font-bold text-muted-foreground opacity-60">
                    {format(new Date(r.createdAt), "MMM d, yyyy")}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild className="h-8 px-3 rounded-lg text-xs font-bold" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/admin/support-requests/${r.id}`}>Inspect</Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-8 h-8 rounded-lg text-destructive hover:bg-destructive/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(r.id);
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-4 border-t border-border/50 bg-muted/10 gap-4">
              <p className="text-xs font-bold text-muted-foreground">
                Page {currentPage} of {totalPages} <span className="opacity-60">&bull; {totalCount} total requests</span>
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)} className="rounded-xl h-8 px-3 gap-1">
                  <ChevronLeft className="w-4 h-4" />
                  <span className="text-xs font-bold">Prev</span>
                </Button>
                <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)} className="rounded-xl h-8 px-3 gap-1">
                  <span className="text-xs font-bold">Next</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Delete Request"
        message="This will permanently delete this support request. This action cannot be undone."
        variant="danger"
        confirmText="Delete"
        onConfirm={() => deleteTarget !== null && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
