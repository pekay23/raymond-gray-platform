"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle } from "lucide-react";

export function CompleteJobForm({ jobId }: { jobId: number }) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleComplete = async () => {
    setLoading(true);
    const res = await fetch("/api/technician/complete-job", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId, code })
    });

    if (res.ok) {
      toast.success("Job completed successfully!");
      router.refresh();
    } else {
      toast.error("Invalid code. Please ask the client for the completion code.");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-xs mx-auto animate-in fade-in duration-500">
      <label htmlFor="complete-code" className="sr-only">Enter Completion Code</label>
      <input
        id="complete-code"
        type="text"
        maxLength={4}
        placeholder="0000"
        className="w-full text-center text-3xl font-bold font-mono tracking-[0.4em] text-foreground bg-muted/30 rounded-xl border border-border focus:ring-2 focus:ring-primary/30 focus:border-primary py-4 transition-all"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
      />
      <button
        onClick={handleComplete}
        disabled={loading || code.length < 4}
        className="w-full bg-emerald-600 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-emerald-700 disabled:opacity-30 transition-all flex justify-center items-center gap-2 shadow-sm"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <><CheckCircle className="w-4 h-4"/> Complete Job</>}
      </button>
    </div>
  );
}
