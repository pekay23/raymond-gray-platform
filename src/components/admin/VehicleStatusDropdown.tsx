"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";

const VEHICLE_STATUSES = [
  "NEW", "BOOKED", "QUOTED", "APPROVED",
  "IN_PROGRESS", "COMPLETED", "INVOICED", "PAID"
];

export function VehicleStatusDropdown({ id, initialStatus }: { id: string; initialStatus: string }) {
  const [status, setStatus] = useState(initialStatus || "NEW");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    setIsLoading(true);

    try {
      const res = await fetch(`/api/vehicle-bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setStatus(newStatus);
        router.refresh();
        toast.success(`Vehicle Booking marked as ${statusLabel(newStatus)}`);
      } else {
        toast.error("Failed to update status");
      }
    } catch {
      toast.error("Network error while updating status");
    }
    setIsLoading(false);
  };

  return (
    <div className="flex items-center gap-3">
      {isLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
      <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${statusBadgeClasses(status)}`}>
        {statusLabel(status)}
      </span>
      <select
        value={status}
        onChange={handleStatusChange}
        disabled={isLoading}
        className="form-select border border-border rounded-lg px-3 py-1.5 text-sm font-bold bg-card text-foreground shadow-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
      >
        {VEHICLE_STATUSES.map(s => (
          <option key={s} value={s}>{statusLabel(s)}</option>
        ))}
      </select>
    </div>
  );
}
