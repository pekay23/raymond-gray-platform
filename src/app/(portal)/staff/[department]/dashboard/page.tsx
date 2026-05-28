import { auth } from "@/lib/auth";
import { HardHat, Clock, Users, FileText } from "lucide-react";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";

export default async function DepartmentDashboardPage({
  params
}: {
  params: Promise<{ department: string }>;
}) {
  const { department } = await params;
  const session = await auth();
  const userName = session?.user?.name || "Staff Member";

  // HR Dashboard
  if (department === "hr") {
    return (
      <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <PageHeader
          title="HR Dashboard"
          subtitle={`Welcome back, ${userName}. Manage personnel, attendance, and recruitment.`}
        />
        <SectionCard title="Quick Actions" description="Common human resources tasks">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-start gap-4 p-4 rounded-xl border border-border bg-muted/30">
              <div className="bg-primary/10 text-primary p-2.5 rounded-lg shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Staff Directory</p>
                <p className="text-xs text-muted-foreground mt-0.5">Manage user access and departments</p>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    );
  }

  // Finance Dashboard
  if (department === "finance") {
    return (
      <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <PageHeader
          title="Finance Dashboard"
          subtitle={`Welcome back, ${userName}. Review invoicing, billing, and reconciliation.`}
        />
        <SectionCard title="Financial Operations" description="Key finance modules">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-start gap-4 p-4 rounded-xl border border-border bg-muted/30">
              <div className="bg-amber-500/10 text-amber-500 p-2.5 rounded-lg shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Invoicing</p>
                <p className="text-xs text-muted-foreground mt-0.5">Process and reconcile invoices</p>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    );
  }

  // Generic/Other Dashboard
  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader
        title={`${department.charAt(0).toUpperCase() + department.slice(1)} Dashboard`}
        subtitle="Internal operations and support tools."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
          <HardHat className="h-3.5 w-3.5" />
          Under Development
        </span>
      </PageHeader>

      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6 flex items-start gap-4 shadow-sm">
        <div className="bg-amber-500 text-white p-2.5 rounded-lg shadow-sm">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground">Department Portal — Coming Soon</h3>
          <p className="text-sm text-muted-foreground mt-1">
            This department portal is currently under development or awaiting specific modules.
          </p>
        </div>
      </div>
    </div>
  );
}
