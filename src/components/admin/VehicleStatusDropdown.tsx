"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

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
        toast.success(`Vehicle Booking marked as ${newStatus}`);
      } else {
        toast.error("Failed to update status");
      }
    } catch (error) {
      toast.error("Network error while updating status");
    }
    setIsLoading(false);
  };

  return (
    <div className="flex items-center gap-2">
      {isLoading && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
      <select
        value={status}
        onChange={handleStatusChange}
        disabled={isLoading}
        className="form-select border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-bold bg-white text-slate-700 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
      >
        {VEHICLE_STATUSES.map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </div>
  );
}
