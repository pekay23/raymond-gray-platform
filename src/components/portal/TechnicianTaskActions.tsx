"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TechnicianTaskActionsProps {
  taskId: string;
  status: string;
}

export function TechnicianTaskActions({ taskId, status }: TechnicianTaskActionsProps) {
  const [isPending, setIsPending] = useState<string | null>(null);
  const router = useRouter();

  const updateStatus = async (nextStatus: "IN_PROGRESS" | "ON_HOLD" | "COMPLETED") => {
    setIsPending(nextStatus);
    try {
      const res = await fetch(`/api/technician/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Task update failed");
      }
      toast.success("Task updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Task update failed");
    } finally {
      setIsPending(null);
    }
  };

  if (status === "COMPLETED" || status === "CANCELLED") return null;

  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {status !== "IN_PROGRESS" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!!isPending}
          onClick={() => updateStatus("IN_PROGRESS")}
          className="gap-1.5"
        >
          <Clock className="size-3.5" />
          Start
        </Button>
      )}
      {status === "IN_PROGRESS" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!!isPending}
          onClick={() => updateStatus("ON_HOLD")}
          className="gap-1.5"
        >
          <Clock className="size-3.5" />
          Hold
        </Button>
      )}
      <Button
        type="button"
        variant="default"
        size="sm"
        disabled={!!isPending}
        onClick={() => updateStatus("COMPLETED")}
        className="gap-1.5"
      >
        <CheckCircle className="size-3.5" />
        Complete
      </Button>
    </div>
  );
}
