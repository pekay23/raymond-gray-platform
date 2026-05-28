import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DepartmentLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ department: string }>;
}) {
  const session = await auth();
  
  if (!session) {
    redirect("/signin?callbackUrl=/staff/dashboard");
  }

  const { department: requestedDept } = await params;
  const userRole = session.user.role;
  const userDept = session.user.staffDepartment;

  // Admins and Super Admins can access any department portal
  if (userRole === "ADMIN" || userRole === "SUPER_ADMIN") {
    return <>{children}</>;
  }

  // If they don't have a department assigned, default to generic
  const currentDept = userDept || "generic";

  // Check if they are trying to access a department that is not theirs
  if (currentDept !== requestedDept) {
    redirect(`/staff/${currentDept}/dashboard`);
  }

  return <>{children}</>;
}
