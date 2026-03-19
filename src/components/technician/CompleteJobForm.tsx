"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";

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
      toast.success("Job Completed Successfully!");
      router.refresh();
    } else {
      toast.error("Invalid Code. Ask client for the Completion Code.");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4 w-full animate-in fade-in duration-500">
      <label htmlFor="complete-code" className="sr-only">Enter Completion Authorization Code</label>
      <input
        id="complete-code"
        type="text"
        maxLength={4}
        placeholder="----"
        className="w-full text-center text-4xl font-black font-mono tracking-[0.5em] text-foreground bg-background rounded-2xl border border-border focus:ring-4 focus:ring-primary/20 focus:border-primary py-6 transition-all shadow-inner"
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
      <button 
        onClick={handleComplete}
        disabled={loading || code.length < 4}
        className="w-full bg-primary text-primary-foreground py-5 rounded-2xl font-black text-lg hover:opacity-90 disabled:opacity-30 disabled:grayscale transition-all flex justify-center items-center gap-3 shadow-xl shadow-primary/20 active:scale-[0.98]"
      >
        {loading ? <Loader2 className="w-6 h-6 animate-spin"/> : <><ShieldCheck className="w-6 h-6"/> FINALIZE REPORT</>}
      </button>
      <p className="text-[10px] text-center font-bold text-muted-foreground uppercase tracking-widest opacity-50">Completion Verification Required</p>
    </div>
  );
}
