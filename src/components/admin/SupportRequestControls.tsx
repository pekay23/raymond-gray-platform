"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import { Button } from "@/components/ui/button";

const SUPPORT_STATUSES = ["NEW", "IN_PROGRESS", "RESOLVED", "CLOSED"];

export function SupportRequestControls({
  id,
  initialStatus,
  initialNotes,
}: {
  id: string;
  initialStatus: string;
  initialNotes: string | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus || "NEW");
  const [notes, setNotes] = useState(initialNotes || "");
  const [statusLoading, setStatusLoading] = useState(false);
  const [notesLoading, setNotesLoading] = useState(false);

  const patch = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/support-services/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("Request failed");
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    setStatusLoading(true);
    try {
      await patch({ status: newStatus });
      setStatus(newStatus);
      router.refresh();
      toast.success(`Marked as ${statusLabel(newStatus)}`);
    } catch {
      toast.error("Failed to update status");
    }
    setStatusLoading(false);
  };

  const handleSaveNotes = async () => {
    setNotesLoading(true);
    try {
      await patch({ notes });
      router.refresh();
      toast.success("Notes saved");
    } catch {
      toast.error("Failed to save notes");
    }
    setNotesLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Status */}
      <div>
        <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4 opacity-70">
          Workflow Status
        </h3>
        <div className="flex items-center gap-3">
          {statusLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
          <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${statusBadgeClasses(status)}`}>
            {statusLabel(status)}
          </span>
          <select
            value={status}
            onChange={handleStatusChange}
            disabled={statusLoading}
            className="form-select border border-border rounded-lg px-3 py-1.5 text-sm font-bold bg-card text-foreground shadow-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
          >
            {SUPPORT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Internal notes */}
      <div className="border-t border-border/30 pt-6">
        <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4 opacity-70">
          Internal Notes
        </h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={5}
          placeholder="Add internal notes about this request..."
          className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground shadow-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition resize-none"
        />
        <Button onClick={handleSaveNotes} disabled={notesLoading} className="mt-3 w-full rounded-xl gap-2">
          {notesLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Notes
        </Button>
      </div>
    </div>
  );
}
