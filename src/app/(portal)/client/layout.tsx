import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) {
    redirect("/signin?callbackUrl=/client/dashboard");
  }
  if (!["CLIENT", "ADMIN", "SUPER_ADMIN"].includes(session.user?.role || "")) {
    redirect(`/${session.user.role.toLowerCase()}/dashboard`);
  }

  return (
    <PortalShell 
      portalType="client"
      userId={session.user.id}
      userName={session.user.name ?? "User"}
      userRole={session.user.role}
      isImpersonating={!!session.user.originalAdminId}
      displayId={session.user.displayId ?? undefined}
    >
      {children}
    </PortalShell>
  );
}
