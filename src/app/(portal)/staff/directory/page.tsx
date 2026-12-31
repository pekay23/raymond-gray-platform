import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Briefcase } from "lucide-react";
import { HIDDEN_ROLES } from "@/lib/types";
import type { Role } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function StaffDirectoryPage() {
  const session = await auth();
  if (!session) redirect("/signin?callbackUrl=/staff/directory");
  if (!["STAFF", "ADMIN", "SUPER_ADMIN"].includes(session.user.role)) {
    redirect(`/${session.user.role.toLowerCase()}/dashboard`);
  }

  // Everyone except clients and the invisible SUPER_ADMIN.
  const people = await prisma.user.findMany({
    where: {
      status: "APPROVED",
      role: { in: ["TECHNICIAN", "STAFF", "ADMIN"], notIn: HIDDEN_ROLES as unknown as Role[] },
    },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true, displayId: true, name: true, email: true, image: true, role: true, specialty: true, staffDepartment: true,
      checkIns: { where: { checkOutAt: null }, orderBy: { checkInAt: "desc" }, take: 1, select: { facility: { select: { name: true } } } },
    },
  });

  const techIds = people.filter((p) => p.role === "TECHNICIAN").map((p) => p.id);
  const loads = techIds.length
    ? await prisma.task.groupBy({ by: ["assigneeId"], where: { assigneeId: { in: techIds }, status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS"] } }, _count: true })
    : [];
  const loadBy = new Map(loads.map((l) => [l.assigneeId, l._count]));

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-500">
      <PageHeader title="Team Directory" subtitle="Staff and technicians, with live on-site presence." />
      <SectionCard title="People" description={`${people.length} active team members`}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((p) => {
            const onSite = p.checkIns[0];
            return (
              <div key={p.id} className="flex items-center gap-3 p-4 rounded-2xl border border-border/50 bg-card">
                <div className="relative">
                  <Avatar className="h-11 w-11 border border-border/50"><AvatarImage src={p.image || ""} /><AvatarFallback className="bg-primary/5 text-primary font-bold text-xs">{p.name?.substring(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                  {p.role === "TECHNICIAN" && (
                    <span className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-background ${onSite ? "bg-green-500" : "bg-muted-foreground/40"}`} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm truncate">{p.name}</p>
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Briefcase className="h-3 w-3" /> {p.specialty || p.staffDepartment || p.role.replace("_", " ")}
                  </p>
                  {p.role === "TECHNICIAN" && (
                    <p className="text-[10px] mt-0.5 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {onSite ? <span className="text-green-600 font-semibold">On site{onSite.facility?.name ? ` · ${onSite.facility.name}` : ""}</span> : <span className="text-muted-foreground">Off site</span>}
                      <span className="text-muted-foreground">· {loadBy.get(p.id) ?? 0} jobs</span>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}
