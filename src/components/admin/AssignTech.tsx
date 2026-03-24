"use client";
import { useState, useEffect } from "react";
import { UserPlus, Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Button } from "@/components/ui/button";

interface Technician {
  id: string;
  name: string;
}

export function AssignTech({ inquiryId, currentTechId, apiUrl = `/api/admin/inquiries/${inquiryId}/assign` }: { inquiryId: number | string, currentTechId: string | null, status?: string, apiUrl?: string }) {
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
      <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg flex items-center justify-between" aria-live="polite">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-bold">
          <Check className="w-4 h-4" />
          <span>Job Assigned</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Select a technician to handle this job.</p>
      <div className="flex flex-col sm:flex-row gap-2 w-full">
        <select
          className="border border-border rounded-lg p-2 text-sm bg-background text-foreground focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none w-full flex-1 transition-colors"
          value={selectedTech}
          onChange={(e) => setSelectedTech(e.target.value)}
        >
          <option value="">Select Technician...</option>
          {techs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <Button
          onClick={() => setShowConfirm(true)}
          disabled={loading || !selectedTech}
          size="lg"
          className="gap-2 w-full sm:w-auto"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <UserPlus className="w-4 h-4"/>}
          Confirm
        </Button>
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
