"use client";

import { AlertTriangle, RotateCcw, CheckSquare } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function TechJobsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-3">Jobs Error</h1>
        <p className="text-muted-foreground mb-8">
          Failed to load your assigned jobs. Please try again.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} size="lg">
            <RotateCcw className="w-4 h-4" /> Try Again
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/technician/dashboard">
              <CheckSquare className="w-4 h-4" /> Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
