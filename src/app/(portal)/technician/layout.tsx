import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";
import { technicianConfig } from "@/components/portal/portal-config";

export default async function TechnicianLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session || session.user?.role !== "TECHNICIAN") {
    redirect("/signin?callbackUrl=/technician/dashboard");
  }

  return <PortalShell config={technicianConfig}>{children}</PortalShell>;
}
