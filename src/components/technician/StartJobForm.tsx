"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Loader2, Play } from "lucide-react";

export function StartJobForm({ jobId }: { jobId: number }) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleStart = async () => {
    setLoading(true);
    const res = await fetch("/api/technician/start-job", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId, code })
    });

    if (res.ok) {
      toast.success("Job started successfully!");
      router.refresh();
    } else {
      toast.error("Invalid code. Please ask the client again.");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-xs mx-auto animate-in fade-in duration-500">
      <label htmlFor="start-code" className="sr-only">Enter 4-Digit Code</label>
      <input
        id="start-code"
        type="text"
        maxLength={4}
        placeholder="0000"
        className="w-full text-center text-3xl font-bold font-mono tracking-[0.4em] text-foreground bg-muted/30 rounded-xl border border-border focus:ring-2 focus:ring-primary/30 focus:border-primary py-4 transition-all"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
      />
      <button
        onClick={handleStart}
        disabled={loading || code.length < 4}
        className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-sm hover:opacity-90 disabled:opacity-30 transition-all flex justify-center items-center gap-2 shadow-sm"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <><Play className="w-4 h-4 fill-current"/> Start Job</>}
      </button>
    </div>
  );
}
