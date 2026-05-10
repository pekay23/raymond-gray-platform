import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";
import { adminConfig } from "@/components/portal/portal-config";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    redirect("/signin?callbackUrl=/admin/dashboard");
  }

  return <PortalShell config={adminConfig}>{children}</PortalShell>;
}
