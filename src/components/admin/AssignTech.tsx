"use client";
import { useState, useEffect } from "react";
import { UserPlus, Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ConfirmModal } from "@/components/ConfirmModal";

interface Technician {
  id: string;
  name: string;
}

export function AssignTech({ inquiryId, currentTechId, status, apiUrl = `/api/admin/inquiries/${inquiryId}/assign` }: { inquiryId: number | string, currentTechId: string | null, status?: string, apiUrl?: string }) {
  const [techs, setTechs] = useState<Technician[]>([]);
  const [selectedTech, setSelectedTech] = useState(currentTechId || "");
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  const isAssigned = !!currentTechId;

  useEffect(() => {
    if (!isAssigned) {
      fetch("/api/admin/technicians").then(res => res.json()).then(setTechs);
    }
  }, [isAssigned]);

  const handleAssign = async () => {
    setShowConfirm(false);
    setLoading(true);
    try {
      const res = await fetch(apiUrl, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ technicianId: selectedTech })
      });

      if (res.ok) {
        toast.success("Technician Assigned");
        router.refresh();
      } else {
        toast.error("Assignment failed");
      }
    } catch {
      toast.error("Network error");
    }
    setLoading(false);
  };

  if (isAssigned) {
    return (
      <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-center justify-between" aria-live="polite">
        <div className="flex items-center gap-2 text-green-700 text-sm font-bold">
          <Check className="w-4 h-4" />
          <span>Job Assigned</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">Select a technician to handle this job.</p>
      <div className="flex flex-col sm:flex-row gap-2 w-full">
        <select
          className="border rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none w-full flex-1"
          value={selectedTech}
          onChange={(e) => setSelectedTech(e.target.value)}
        >
          <option value="">Select Technician...</option>
          {techs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <button
          onClick={() => setShowConfirm(true)}
          disabled={loading || !selectedTech}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-50 w-full sm:w-auto whitespace-nowrap"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <UserPlus className="w-4 h-4"/>}
          Confirm
        </button>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        title="Assign Technician"
        message="Assign this technician? This will generate security codes for the job."
        variant="warning"
        confirmText="Assign"
        onConfirm={handleAssign}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
