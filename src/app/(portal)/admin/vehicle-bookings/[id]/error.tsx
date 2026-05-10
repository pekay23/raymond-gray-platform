"use client";

import { AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function VehicleBookingDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Card className="p-12 text-center rounded-3xl animate-in fade-in duration-500">
      <CardContent className="space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Failed to load booking</h3>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          {error.message || "An unexpected error occurred while loading this booking."}
        </p>
        <Button onClick={reset} variant="outline" size="sm">
          Try Again
        </Button>
      </CardContent>
    </Card>
  );
}
