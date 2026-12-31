import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function StaffPage() {
  const session = await auth();
  const department = session?.user?.staffDepartment || "generic";
  redirect(`/staff/${department}/dashboard`);
}
