"use client";

import { useState } from "react";
import { toast } from "sonner";

export function TechnicianNotesForm({
  jobId,
  existingNotes,
}: {
  jobId: number;
  existingNotes: string;
}) {
  const [notes, setNotes] = useState(existingNotes);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/technician/jobs/${jobId}/notes`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save");
      }
      toast.success("Notes saved");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to save notes";
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Add notes about this job..."
        rows={3}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y"
      />
      <button
        onClick={handleSave}
        disabled={saving || notes === existingNotes}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
      >
        {saving ? "Saving..." : "Save Notes"}
      </button>
    </div>
  );
}
