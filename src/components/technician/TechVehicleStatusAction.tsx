"use client";

import { useState } from "react";
import { Loader2, Play, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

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
        toast.success(`Job marked as ${newStatus.replace("_", " ")}`);
      } else {
        toast.error("Failed to update status");
      }
    } catch (error) {
      toast.error("Network error");
    }
    setIsLoading(false);
  };

  if (currentStatus === "ASSIGNED") {
    return (
      <button 
        onClick={() => handleUpdate("IN_PROGRESS")}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
        Start Job
      </button>
    );
  }

  if (currentStatus === "IN_PROGRESS") {
    return (
      <button 
        onClick={() => handleUpdate("COMPLETED")}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
        Complete Job
      </button>
    );
  }

  return (
    <div className="w-full text-center py-4 bg-slate-100 rounded-xl border border-slate-200 text-slate-500 font-bold">
      Status: {currentStatus}
    </div>
  );
}
