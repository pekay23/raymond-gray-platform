"use client";

import { AlertTriangle, RotateCcw, LayoutDashboard } from "lucide-react";
import Link from "next/link";

export default function TechnicianError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-6">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-3xl font-bold text-neutral-900 mb-3">Something went wrong</h1>
        <p className="text-neutral-600 mb-8">
          An error occurred in the technician portal. Please try again.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-neutral-900 text-white font-bold rounded-lg hover:bg-neutral-800 transition"
          >
            <RotateCcw className="w-4 h-4" /> Try Again
          </button>
          <Link
            href="/technician/dashboard"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-neutral-900 font-bold rounded-lg border border-neutral-200 hover:bg-neutral-50 transition"
          >
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
