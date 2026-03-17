"use client";

import { PortalShell } from "@/components/portal/PortalShell";
import { technicianConfig } from "@/components/portal/portal-config";

export default function TechnicianLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell config={technicianConfig}>{children}</PortalShell>;
}
