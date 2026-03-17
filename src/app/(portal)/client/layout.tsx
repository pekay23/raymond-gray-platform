"use client";

import { PortalShell } from "@/components/portal/PortalShell";
import { clientConfig } from "@/components/portal/portal-config";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell config={clientConfig}>{children}</PortalShell>;
}
