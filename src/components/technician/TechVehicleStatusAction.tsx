"use client";

import { useState } from "react";
import { Loader2, Play, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";

export function TechVehicleStatusAction({ jobId, currentStatus }: { jobId: string, currentStatus: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleUpdate = async (newStatus: "IN_PROGRESS" | "COMPLETED") => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/technician/vehicle-jobs/${jobId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        router.refresh();
        toast.success(`Job marked as ${statusLabel(newStatus)}`);
      } else {
        toast.error("Failed to update status");
      }
    } catch {
      toast.error("Network error");
    }
    setIsLoading(false);
  };

  if (currentStatus === "ASSIGNED" || currentStatus === "NEW" || currentStatus === "BOOKED" || currentStatus === "QUOTED" || currentStatus === "APPROVED") {
    return (
      <button
        onClick={() => handleUpdate("IN_PROGRESS")}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-3.5 px-6 rounded-xl transition-all shadow-sm hover:opacity-90 disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
        Start Job
      </button>
    );
  }

  if (currentStatus === "IN_PROGRESS") {
    return (
      <button
        onClick={() => handleUpdate("COMPLETED")}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-sm hover:bg-emerald-700 disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
        Complete Job
      </button>
    );
  }

  return (
    <div className={`w-full text-center py-3 rounded-xl border font-bold text-sm ${statusBadgeClasses(currentStatus)}`}>
      {statusLabel(currentStatus)}
    </div>
  );
}
