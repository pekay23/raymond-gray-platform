"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import {
  Search,
  Loader2,
  RefreshCcw,
  Trash2,
  Eye,
  Car,
  Filter
} from "lucide-react";


import Link from "next/link";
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

import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";

export default function VehicleBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/vehicle-bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(Array.isArray(data) ? data : []);
      } else {
        setBookings([]);
      }
    } catch {
      // silently handle fetch errors
    }
    setIsLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBookings();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/vehicle-bookings/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Booking record purged");
        fetchBookings();
      } else {
        toast.error("Failed to delete");
      }
    } catch {
      toast.error("Network synchronization error");
    }
    setDeleteTarget(null);
  };

  const filtered = bookings.filter((b) => {
    const matchesSearch =
      b.jobId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.regNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.vehicleMake.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statuses = ["ALL", "NEW", "BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS", "COMPLETED", "INVOICED", "PAID"];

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
              placeholder="Filter by Job ID, Name, or Plate..."
              className="pl-10 h-10 rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={fetchBookings}
            disabled={isLoading}
            className="rounded-xl"
            aria-label="Refresh bookings list"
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
                onClick={() => setStatusFilter(s)}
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

      ) : filtered.length === 0 ? (
        <Card className="rounded-3xl p-20 text-center">
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Car className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No Bookings Found</h3>
          <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">There are no records matching your filter criteria.</p>
        </Card>

      ) : (
        <Card className="p-0 overflow-hidden">
          <Table className="min-w-[1100px]">
            <TableHeader>
              <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Job ID</TableHead>
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Date</TableHead>
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Vehicle & Customer</TableHead>
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Service Type</TableHead>
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Status</TableHead>
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((b) => (
                <TableRow key={b.id} className="group hover:bg-muted/30">
                  <TableCell className="p-5">
                    <span className="font-mono font-black text-foreground text-xs tracking-tighter bg-muted/50 px-2 py-1 rounded-lg">
                      {b.jobId}
                    </span>
                  </TableCell>
                  <TableCell className="p-5 text-xs font-bold text-muted-foreground tabular-nums opacity-60">
                    {format(new Date(b.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center border border-foreground/10 group-hover:scale-105 transition-transform">
                        <Car className="w-5 h-5 text-foreground opacity-60" />
                      </div>
                      <div>
                        <div className="font-bold text-foreground text-sm tracking-tight">{b.vehicleMake} {b.vehicleModel}</div>
                        <div className="text-[10px] font-black text-muted-foreground tracking-widest uppercase opacity-60">{b.fullName} &bull; {b.regNumber}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="p-5 text-xs font-bold text-foreground/80 tracking-tight">
                    <span className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-md uppercase text-[10px] font-black tracking-tighter mr-2">
                      {b.serviceType}
                    </span>
                    {b.technician?.name && (
                      <span className="text-muted-foreground opacity-60 font-medium italic">Assigned: {b.technician.name}</span>
                    )}
                  </TableCell>
                  <TableCell className="p-5">
                    <span className={`inline-flex px-2.5 py-1 text-[10px] font-black rounded-lg border uppercase tracking-widest shadow-sm ${statusBadgeClasses(b.status)}`}>
                      {statusLabel(b.status)}
                    </span>
                  </TableCell>
                  <TableCell className="p-5">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild className="rounded-xl hover:text-primary hover:bg-primary/10">
                        <Link href={`/admin/vehicle-bookings/${b.id}`} aria-label={`Inspect booking ${b.jobId}`}>
                          <Eye className="w-4 h-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(b.id)}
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
