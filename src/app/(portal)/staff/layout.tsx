import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) {
    redirect("/signin?callbackUrl=/staff/dashboard");
  }
  if (!["STAFF", "ADMIN", "SUPER_ADMIN"].includes(session.user?.role ?? "")) {
    redirect(`/${session.user.role.toLowerCase()}/dashboard`);
  }

  return (
    <PortalShell 
      portalType="staff"
      userId={session.user.id}
      userName={session.user.name ?? "User"}
      userRole={session.user.role}
      isImpersonating={!!session.user.originalAdminId}
      staffDepartment={session.user.staffDepartment}
      displayId={session.user.displayId ?? undefined}
    >
      {children}
    </PortalShell>
  );
}
