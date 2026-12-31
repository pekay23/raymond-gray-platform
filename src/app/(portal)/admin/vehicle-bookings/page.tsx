"use client";

import { useEffect, useState, useCallback } from "react";
import { format } from "date-fns";
import {
  Search,
  Loader2,
  RefreshCcw,
  Trash2,
  Eye,
  Car,
  Filter,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

interface Booking {
  id: string;
  jobId: string;
  createdAt: string;
  fullName: string;
  whatsappNumber: string;
  email: string | null;
  location: string;
  vehicleMake: string;
  vehicleModel: string;
  regNumber: string;
  serviceType: string;
  status: string;
  technician: { id: string; name: string; email: string } | null;
}

interface PaginatedBookingsResponse {
  data: Booking[];
  total: number;
  page: number;
  limit: number;
}

import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";

export default function VehicleBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const PAGE_LIMIT = 25;

  const fetchBookings = useCallback(async (activeSearch: string, activeStatus: string, activePage: number) => {
    setIsLoading(true);
    try {
      const q = new URLSearchParams();
      if (activeSearch.trim()) q.append("search", activeSearch.trim());
      if (activeStatus !== "ALL") q.append("status", activeStatus);
      q.append("page", activePage.toString());
      q.append("limit", PAGE_LIMIT.toString());

      const res = await fetch(`/api/vehicle-bookings?${q.toString()}`);
      if (res.ok) {
        const payload = (await res.json()) as PaginatedBookingsResponse | Booking[];
        if (Array.isArray(payload)) {
          setBookings(payload);
          setTotalCount(payload.length);
        } else {
          setBookings(payload.data || []);
          setTotalCount(payload.total || 0);
        }
      } else {
        setBookings([]);
        setTotalCount(0);
      }
    } catch {
      // silently handle network/fetch errors
    }
    setIsLoading(false);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleStatusChange = (s: string) => {
    setStatusFilter(s);
    setCurrentPage(1);
  };

  // Wire dynamic execution pipeline (with light debounce on search input)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings(searchTerm, statusFilter, currentPage);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, statusFilter, currentPage, fetchBookings]);

  const manualRefresh = () => {
    fetchBookings(searchTerm, statusFilter, currentPage);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/vehicle-bookings/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Booking record purged");
        manualRefresh();
      } else {
        toast.error("Failed to delete");
      }
    } catch {
      toast.error("Network synchronization error");
    }
    setDeleteTarget(null);
  };

  const statuses = ["ALL", "NEW", "BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS", "COMPLETED", "INVOICED", "PAID"];
  
  const totalPages = Math.ceil(totalCount / PAGE_LIMIT);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Vehicle Bookings</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage and track all vehicle service bookings.</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input
              type="text"
              placeholder="Search anywhere..."
              className="pl-10 h-10 rounded-xl"
              value={searchTerm}
              onChange={handleSearchChange}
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
            <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* OPERATIONAL FILTERS */}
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
                onClick={() => handleStatusChange(s)}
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
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading Bookings...</p>
        </div>

      ) : bookings.length === 0 ? (
        <Card className="rounded-3xl p-20 text-center">
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Car className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No Bookings Found</h3>
          <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">Try adjusting your search or active filters.</p>
        </Card>

      ) : (
        <Card className="p-0 overflow-hidden flex flex-col">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <Table className="min-w-[1100px]">
              <TableHeader>
                <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                  <TableHead className="p-5 pl-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] w-28">Job ID</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Customer</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Vehicle</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Service Type</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Date</TableHead>
                  <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Status</TableHead>
                  <TableHead className="p-5 pr-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b.id} className="group hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => router.push(`/admin/vehicle-bookings/${b.id}`)}>
                    <TableCell className="p-5">
                      <span className="font-mono font-black text-foreground text-xs tracking-tighter bg-muted/50 px-2 py-1 rounded-lg">
                        {b.jobId}
                      </span>
                    </TableCell>
                    <TableCell className="p-5">
                      <div className="font-bold text-foreground text-sm tracking-tight">{b.fullName}</div>
                    </TableCell>
                    <TableCell className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-foreground/5 flex items-center justify-center border border-foreground/10 group-hover:scale-105 transition-transform">
                          <Car className="w-4 h-4 text-foreground opacity-60" />
                        </div>
                        <div>
                          <div className="font-bold text-foreground text-sm tracking-tight">{b.vehicleMake} {b.vehicleModel}</div>
                          <div className="text-[10px] font-black text-muted-foreground tracking-widest uppercase opacity-60">{b.regNumber}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="p-5 text-xs font-bold text-foreground/80 tracking-tight">
                      <span className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-md uppercase text-[10px] font-black tracking-tighter mr-2">
                        {b.serviceType}
                      </span>
                      {b.technician?.name && (
                        <div className="text-[10px] text-muted-foreground opacity-60 font-medium italic mt-1">Assigned: {b.technician.name}</div>
                      )}
                    </TableCell>
                    <TableCell className="p-5 text-xs font-bold text-muted-foreground tabular-nums opacity-60 whitespace-nowrap">
                      {format(new Date(b.createdAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="p-5">
                      <span className={`inline-flex px-2.5 py-1 text-[10px] font-black rounded-lg border uppercase tracking-widest shadow-sm ${statusBadgeClasses(b.status)}`}>
                        {statusLabel(b.status)}
                      </span>
                    </TableCell>
                    <TableCell className="p-5">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" asChild className="rounded-xl hover:text-primary hover:bg-primary/10" onClick={(e) => e.stopPropagation()}>
                          <Link href={`/admin/vehicle-bookings/${b.id}`} aria-label={`Inspect booking ${b.jobId}`}>
                            <Eye className="w-4 h-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => { e.stopPropagation(); setDeleteTarget(b.id); }}
                          className="rounded-xl hover:text-destructive hover:bg-destructive/10"
                          aria-label={`Delete booking ${b.jobId}`}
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

          {/* Mobile Responsive Grid */}
          <div className="md:hidden p-4 space-y-4">
            {bookings.map((b) => (
              <div key={b.id} className="block bg-muted/10 rounded-2xl p-5 border border-border/50 hover:border-primary/20 hover:bg-muted/30 transition-colors relative overflow-hidden cursor-pointer" onClick={() => router.push(`/admin/vehicle-bookings/${b.id}`)}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="font-mono font-black text-foreground/60 text-[10px] tracking-tighter bg-muted/50 px-2 py-1 rounded-md mb-1 inline-block">
                      {b.jobId}
                    </span>
                    <div className="font-bold text-base tracking-tight text-foreground mt-1">{b.vehicleMake} {b.vehicleModel}</div>
                    <div className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      {b.fullName} &bull; <span className="uppercase">{b.regNumber}</span>
                    </div>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 text-[9px] font-black rounded-full border uppercase tracking-widest ${statusBadgeClasses(b.status)}`}>
                    {statusLabel(b.status)}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-medium bg-background/50 p-3 rounded-xl border border-border/30 mb-4">
                   <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Car className="w-4 h-4" />
                   </div>
                   <div className="min-w-0 flex-1">
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-0.5">Service Type</p>
                     <p className="font-bold text-foreground truncate leading-tight">{b.serviceType}</p>
                   </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border/30">
                  <span className="text-[10px] font-bold text-muted-foreground opacity-60">
                    {format(new Date(b.createdAt), "MMM d, yyyy")}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild className="h-8 px-3 rounded-lg text-xs font-bold" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/admin/vehicle-bookings/${b.id}`}>Inspect</Link>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="w-8 h-8 rounded-lg text-destructive hover:bg-destructive/10"
                      onClick={(e) => { e.stopPropagation(); setDeleteTarget(b.id); }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-4 border-t border-border/50 bg-muted/10 gap-4">
              <p className="text-xs font-bold text-muted-foreground">
                Page {currentPage} of {totalPages} <span className="opacity-60">&bull; {totalCount} total bookings</span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  className="rounded-xl h-8 px-3 gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="text-xs font-bold">Prev</span>
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="rounded-xl h-8 px-3 gap-1"
                >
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
        title="Delete Booking"
        message="This will permanently delete this booking record. This action cannot be undone."
        variant="danger"
        confirmText="Delete"
        onConfirm={() => deleteTarget !== null && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />

      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 pb-10">
        Vehicle Booking System
      </p>
    </div>
  );
}
