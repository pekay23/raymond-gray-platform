"use client";

import { useState } from "react";
import { Copy, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ClientEndCodeCard({ endCode }: { endCode: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(endCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for non-HTTPS
      const el = document.createElement("textarea");
      el.value = endCode;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Card className="border-primary/30">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-base font-bold">
          Completion Code
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Give this code to the technician when the job is finished.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-4 bg-muted/30 border border-border rounded-xl px-8 py-5">
          <span className="text-4xl font-extrabold text-foreground tracking-[0.3em] tabular-nums font-mono">
            {endCode}
          </span>
          <button
            onClick={handleCopy}
            className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            aria-label="Copy code"
          >
            {copied ? (
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            ) : (
              <Copy className="w-5 h-5" />
            )}
          </button>
        </div>
        {copied && (
          <span className="text-xs text-emerald-600 font-medium animate-in fade-in duration-200">
            Copied to clipboard
          </span>
        )}
      </CardContent>
    </Card>
  );
}
