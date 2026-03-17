"use client";

import { PortalShell } from "@/components/portal/PortalShell";
import { adminConfig } from "@/components/portal/portal-config";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell config={adminConfig}>{children}</PortalShell>;
}
