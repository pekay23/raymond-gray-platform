import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";

export default async function TechnicianLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session || session.user?.role !== "TECHNICIAN") {
    redirect("/signin?callbackUrl=/technician/dashboard");
  }

  return (
    <PortalShell portalType="technician" userName={session.user.name ?? "User"} userRole={session.user.role}>
      {children}
    </PortalShell>
  );
}
