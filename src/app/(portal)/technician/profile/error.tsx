"use client";

import { PortalError } from "@/components/portal/PortalError";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <PortalError error={error} reset={reset} backHref="/technician/dashboard" backLabel="Back to Dashboard" />;
}
