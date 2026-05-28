import { notFound } from "next/navigation";
import { format } from "date-fns";
import { HardDrive, AlertCircle, Calendar, Settings, FileText, Activity, MapPin, Building, Wrench } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { Badge } from "@/components/ui/badge";

const STATUS_STYLE: Record<string, string> = {
  OPERATIONAL: "bg-success/10 text-success border-success/30",
  NEEDS_ATTENTION: "bg-warning/10 text-warning border-warning/30",
  DOWN: "bg-destructive/10 text-destructive border-destructive/30",
  RETIRED: "bg-muted text-muted-foreground border-border",
};

export default async function EquipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const equipment = await prisma.equipment.findUnique({
    where: { id },
    include: {
      company: true,
      facility: true,
      tasks: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { assignee: true }
      }
    }
  });

  if (!equipment) return notFound();

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title={equipment.name}
        subtitle={equipment.category || "General Asset"}
        backHref="/portal"
      >
        <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${STATUS_STYLE[equipment.status] ?? STATUS_STYLE.RETIRED}`}>
          {equipment.status === "OPERATIONAL" ? <Activity className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
          {equipment.status.replace("_", " ")}
        </span>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Details */}
        <div className="space-y-6 lg:col-span-2">
          <SectionCard title="Asset Information" icon={HardDrive}>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Asset Tag</p>
                <p className="mt-1 font-mono text-lg font-medium">{equipment.assetTag || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Serial Number</p>
                <p className="mt-1 font-mono text-lg font-medium">{equipment.serial || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Location</p>
                <div className="mt-1 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">{equipment.location || "Not specified"}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Facility</p>
                <div className="mt-1 flex items-center gap-2">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">{equipment.facility?.name || "Unassigned"}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Installed</p>
                <p className="mt-1 font-medium">{equipment.installedAt ? format(equipment.installedAt, "MMM d, yyyy") : "Unknown"}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Warranty Ends</p>
                <p className="mt-1 font-medium">{equipment.warrantyEnd ? format(equipment.warrantyEnd, "MMM d, yyyy") : "Unknown"}</p>
              </div>
            </div>
            
            {equipment.notes && (
              <div className="mt-6 border-t border-border/50 pt-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Notes</p>
                <p className="mt-2 text-sm text-foreground/80">{equipment.notes}</p>
              </div>
            )}
          </SectionCard>

          <SectionCard title="Recent Tasks" icon={Wrench}>
            {equipment.tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tasks logged for this asset.</p>
            ) : (
              <div className="space-y-4">
                {equipment.tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between rounded-xl border border-border/50 p-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{task.title}</span>
                        <Badge variant="outline" className="text-[10px]">{task.status}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {format(task.createdAt, "MMM d, yyyy")} • Assigned to {task.assignee?.name || "Unassigned"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <SectionCard title="Quick Actions" icon={Settings}>
            <div className="space-y-3">
              <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary p-3 font-bold text-primary-foreground transition-all hover:bg-primary/90">
                <Wrench className="h-4 w-4" /> Log Service
              </button>
            </div>
          </SectionCard>

          {equipment.docUrls.length > 0 && (
            <SectionCard title="Documentation" icon={FileText}>
              <div className="space-y-3">
                {equipment.docUrls.map((doc, idx) => (
                  <a key={idx} href={doc} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-border/50 p-3 transition-colors hover:bg-muted/50">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm font-medium">Document {idx + 1}</span>
                  </a>
                ))}
              </div>
            </SectionCard>
          )}
        </div>
      </div>
    </div>
  );
}
