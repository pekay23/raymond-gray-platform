"use client";

import { AlertCircle } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in duration-500">
      <div className="w-14 h-14 bg-destructive/10 rounded-2xl flex items-center justify-center mb-6 border border-destructive/20">
        <AlertCircle className="w-7 h-7 text-destructive" />
      </div>
      <h2 className="text-xl font-bold text-foreground mb-2">
        Something went wrong
      </h2>
      <p className="text-sm text-muted-foreground mb-6 max-w-sm">
        {error.message || "Failed to load vehicle jobs. Please try again."}
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={reset}
          className="px-5 py-2 bg-primary text-primary-foreground rounded-xl font-bold text-sm shadow-sm hover:opacity-90 transition-all"
        >
          Try Again
        </button>
        <Link
          href="/technician/dashboard"
          className="px-5 py-2 bg-muted text-foreground rounded-xl font-bold text-sm hover:bg-muted/80 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
