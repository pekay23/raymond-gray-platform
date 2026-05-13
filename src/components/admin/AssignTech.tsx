"use client";
import { useState, useEffect } from "react";
import { UserPlus, Loader2, Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Button } from "@/components/ui/button";

interface TechApiData {
  id: string;
  name: string;
  specialty?: string | null;
  _count?: {
    assignedJobs: number;
    vehicleJobs: number;
  };
}

export function AssignTech({ 
  inquiryId, 
  currentTechId, 
  autoSuggested = false, 
  apiUrl = `/api/admin/inquiries/${inquiryId}/assign` 
}: { 
  inquiryId: number | string, 
  currentTechId: string | null, 
  autoSuggested?: boolean, 
  status?: string, 
  apiUrl?: string 
}) {
  const [techs, setTechs] = useState<TechApiData[]>([]);
  const [selectedTech, setSelectedTech] = useState(currentTechId || "");
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  const isAssigned = !!currentTechId && !autoSuggested;

  useEffect(() => {
    if (!isAssigned || autoSuggested) {
      fetch("/api/admin/technicians")
        .then(res => res.json())
        .then((data: TechApiData[]) => {
          // INTELLIGENT RANKING: Sort by Total Load (Ascending) so least busy techs appear first.
          const sorted = [...data].sort((a, b) => {
            const loadA = (a._count?.assignedJobs || 0) + (a._count?.vehicleJobs || 0);
            const loadB = (b._count?.assignedJobs || 0) + (b._count?.vehicleJobs || 0);
            return loadA - loadB;
          });
          setTechs(sorted);
        })
        .catch(err => console.error("Tech load fail", err));
    }
  }, [isAssigned, autoSuggested]);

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
        toast.success("Technician Dispatched Successfully");
        router.refresh();
      } else {
        toast.error("Failed to dispatch technician");
      }
    } catch {
      toast.error("Network infrastructure fault");
    }
    setLoading(false);
  };

  if (isAssigned) {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl flex items-center justify-between group animate-in fade-in" aria-live="polite">
        <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-widest">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Check className="w-4 h-4" />
          </div>
          <span>Dispatched & Active</span>
        </div>
      </div>
    );
  }

  const isOverridden = autoSuggested && selectedTech !== currentTechId;
  const isUnchangedRec = autoSuggested && selectedTech === currentTechId;

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-70">
          {autoSuggested ? "Review Recommendation" : "Smart Dispatch"}
        </p>
        <div className="flex items-center gap-1 text-[9px] font-black text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded">
          <Sparkles className="w-3 h-3" /> {autoSuggested ? "Auto-Calculated" : "Intelligent Ranking"}
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full">
        <div className="relative">
          <select
            className={`h-12 border rounded-xl px-4 text-sm font-bold bg-background text-foreground focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none w-full transition-all cursor-pointer appearance-none shadow-sm ${
              isUnchangedRec ? "border-amber-500/40 text-amber-700 dark:text-amber-400" : "border-border"
            }`}
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E\")", backgroundPosition: "right 1rem center", backgroundRepeat: "no-repeat", backgroundSize: "1em" }}
          >
            <option value="">-- Select Targeted Technician --</option>
            {techs.map(t => {
              const load = (t._count?.assignedJobs || 0) + (t._count?.vehicleJobs || 0);
              const labelSpecialty = t.specialty ? `(${t.specialty})` : "(General)";
              const loadStatus = load === 0 ? "AVAIL" : `BUSY: ${load}`;
              const isRec = autoSuggested && t.id === currentTechId;
              return (
                <option key={t.id} value={t.id} className="py-2 font-bold">
                  {t.name} {labelSpecialty} — Load: {loadStatus} {isRec ? " ⭐ (SYSTEM CHOICE)" : ""}
                </option>
              );
            })}
          </select>
        </div>

        <Button
          onClick={() => setShowConfirm(true)}
          disabled={loading || !selectedTech}
          size="lg"
          className={`h-12 gap-3 w-full font-black uppercase tracking-widest text-xs transition-all active:scale-[0.98] ${
            isUnchangedRec 
              ? "bg-amber-600 hover:bg-amber-700 text-white shadow-xl shadow-amber-500/20" 
              : isOverridden
                ? "bg-destructive hover:bg-destructive/90 text-white shadow-xl shadow-destructive/20"
                : "shadow-xl shadow-primary/20"
          }`}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin"/>
          ) : isUnchangedRec ? (
            <Check className="w-4 h-4"/>
          ) : isOverridden ? (
            <Sparkles className="w-4 h-4"/>
          ) : (
            <UserPlus className="w-4 h-4"/>
          )}
          {isUnchangedRec 
            ? "Confirm System Pick" 
            : isOverridden 
              ? "Execute Override Replace" 
              : "Execute Dispatch"}
        </Button>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        title={isOverridden ? "Confirm Manual Override" : "Confirm Logistics Dispatch"}
        message={
          isOverridden
            ? "Caution: You are replacing the system-recommended agent with a manual technician assignment. Proceed with replacement?"
            : "Warning: Dispatches securely generate tracking keys and notify operational staff. Proceed with confirmation?"
        }
        variant={isOverridden ? "danger" : "warning"}
        confirmText={isOverridden ? "Override & Assign" : "Confirm Dispatch"}
        onConfirm={handleAssign}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
