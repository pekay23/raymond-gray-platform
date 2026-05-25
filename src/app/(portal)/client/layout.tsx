import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session || !["CLIENT", "ADMIN"].includes(session.user?.role || "")) {
    redirect("/signin?callbackUrl=/client/dashboard");
  }

  return (
    <PortalShell portalType="client" userName={session.user.name ?? "User"} userRole={session.user.role}>
      {children}
    </PortalShell>
  );
}
