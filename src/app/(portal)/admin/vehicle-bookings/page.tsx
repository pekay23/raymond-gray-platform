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
  Calendar,
  MapPin,
  Wrench,
  Smartphone,
  ClipboardCheck,
  Filter
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ConfirmModal";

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

const STATUS_SHIELDS: Record<string, string> = {
  NEW: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  BOOKED: "bg-indigo-500/10 text-indigo-400 border-indigo-200",
  QUOTED: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  APPROVED: "bg-primary/10 text-primary border-primary/20",
  IN_PROGRESS: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  COMPLETED: "bg-teal-500/10 text-teal-400 border-teal-500/20",
  INVOICED: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  PAID: "bg-primary text-primary-foreground border-primary",
};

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
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Fleet Logbook</h1>
          <p className="text-muted-foreground font-medium mt-1">Lifecycle management for all vehicle service engagements.</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <input
              type="text"
              placeholder="Filter by Job ID, Name, or Plate..."
              className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={fetchBookings}
            className={`p-2.5 bg-card border border-border rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-all shadow-sm
              ${isLoading ? 'opacity-50 pointer-events-none' : ''}
            `}
            aria-label="Refresh bookings list"
          >
            <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* OPERATIONAL FILTERS */}
      <div className="flex items-center gap-4 py-2 overflow-x-auto no-scrollbar">
        <div className="bg-card px-3 py-2 rounded-xl border border-border flex items-center gap-2 shrink-0">
          <Filter className="w-3.5 h-3.5 text-muted-foreground opacity-60" />
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mr-2">Status</span>
          <div className="flex gap-1.5">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all 
                  ${statusFilter === s
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                  }`}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="p-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Accessing Fleet Records...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card rounded-3xl border border-border/50 p-20 text-center shadow-sm">
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Car className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No Assignments Found</h3>
          <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">The fleet registry contains no records matching these filter coordinates.</p>
        </div>
      ) : (
        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="w-full overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse min-w-[1100px]">
              <thead>
                <tr className="border-b border-border/50 bg-muted/20">
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Assignment ID</th>
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Deployment</th>
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Asset & Client</th>
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Service Protocol</th>
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Operational Status</th>
                  <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right">Tools</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {filtered.map((b) => (
                  <tr key={b.id} className="group hover:bg-muted/30 transition-colors">
                    <td className="p-5">
                      <span className="font-mono font-black text-foreground text-xs tracking-tighter bg-muted/50 px-2 py-1 rounded-lg">
                        {b.jobId}
                      </span>
                    </td>
                    <td className="p-5 text-xs font-bold text-muted-foreground tabular-nums opacity-60">
                      {format(new Date(b.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="p-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center border border-foreground/10 group-hover:scale-105 transition-transform">
                          <Car className="w-5 h-5 text-foreground opacity-60" />
                        </div>
                        <div>
                          <div className="font-bold text-foreground text-sm tracking-tight">{b.vehicleMake} {b.vehicleModel}</div>
                          <div className="text-[10px] font-black text-muted-foreground tracking-widest uppercase opacity-60">{b.fullName} &bull; {b.regNumber}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-5 text-xs font-bold text-foreground/80 tracking-tight">
                      <span className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-md uppercase text-[10px] font-black tracking-tighter mr-2">
                        {b.serviceType}
                      </span>
                      {b.technician?.name && (
                        <span className="text-muted-foreground opacity-60 font-medium italic">Assigned: {b.technician.name}</span>
                      )}
                    </td>
                    <td className="p-5">
                      <span
                        className={`inline-flex px-2.5 py-1 text-[10px] font-black rounded-lg border uppercase tracking-widest shadow-sm ${
                          STATUS_SHIELDS[b.status] || "bg-muted text-muted-foreground border-border"
                        }`}
                      >
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/vehicle-bookings/${b.id}`}
                          className="p-2.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                          aria-label={`Inspect booking ${b.jobId}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(b.id)}
                          className="p-2.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                          aria-label={`Flush booking ${b.jobId}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Execute Data Wipe"
        message="This will permanently dismantle the entire vehicle booking record and linked sub-processes. This action is terminal."
        variant="danger"
        confirmText="Confirm Wipe"
        onConfirm={() => deleteTarget !== null && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />

      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 pb-10">
        Fleet Management Subsystem Active [Encryption Level 4]
      </p>
    </div>
  );
}
