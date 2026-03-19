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
      toast.success("Code Verified! Job Timer Started.");
      router.refresh();
    } else {
      toast.error("Invalid Code. Ask client again.");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-4 w-full animate-in fade-in duration-500">
      <label htmlFor="start-code" className="sr-only">Enter 4-Digit Activation Code</label>
      <input
        id="start-code"
        type="text"
        maxLength={4}
        placeholder="----"
        className="w-full text-center text-4xl font-black font-mono tracking-[0.5em] text-foreground bg-background rounded-2xl border border-border focus:ring-4 focus:ring-primary/20 focus:border-primary py-6 transition-all shadow-inner"
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
      <button 
        onClick={handleStart}
        disabled={loading || code.length < 4}
        className="w-full bg-primary text-primary-foreground py-5 rounded-2xl font-black text-lg hover:opacity-90 disabled:opacity-30 disabled:grayscale transition-all flex justify-center items-center gap-3 shadow-xl shadow-primary/20 active:scale-[0.98]"
      >
        {loading ? <Loader2 className="w-6 h-6 animate-spin"/> : <><Play className="w-5 h-5 fill-current"/> INITIALIZE MISSION</>}
      </button>
      <p className="text-[10px] text-center font-bold text-muted-foreground uppercase tracking-widest opacity-50">Secure Handshake Required</p>
    </div>
  );
}
