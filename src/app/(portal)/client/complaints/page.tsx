import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, MessageSquare, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { ComplaintListClient } from "./ComplaintListClient";

export default async function ClientComplaintsPage() {
  const session = await auth();

  if (!session) {
    redirect("/signin?callbackUrl=/client/complaints");
  }

  // Fetch the user's companyId
  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
    select: { companyId: true },
  });

  // Fetch complaints
  const complaints = await prisma.complaint.findMany({
    where: {
      OR: [
        { reporterEmail: session.user.email! },
        { companyId: user?.companyId || "non-existent" }
      ]
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const stats = {
    total: complaints.length,
    open: complaints.filter(c => c.status !== "RESOLVED" && c.status !== "CLOSED").length,
    resolved: complaints.filter(c => c.status === "RESOLVED" || c.status === "CLOSED").length,
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader 
        title="My Complaints" 
        subtitle="Track and manage the status of your reported issues."
      >
        <Button asChild className="gap-2 rounded-xl font-bold bg-coral-600 hover:bg-coral-700 text-white">
          <Link href="/client/log-complaint">
            <Plus className="h-4 w-4" /> Log Complaint
          </Link>
        </Button>
      </PageHeader>

      <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 no-scrollbar">
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Open Issues" value={stats.open} icon={AlertCircle} tone="danger" hint="Requires action" />
        </div>
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Resolved" value={stats.resolved} icon={CheckCircle} tone="success" hint="Completed" />
        </div>
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Total Logged" value={stats.total} icon={MessageSquare} tone="info" hint="All time" />
        </div>
      </div>

      <SectionCard title="Complaint History">
        {complaints.length === 0 ? (
          <div className="py-12 text-center">
            <MessageSquare className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
            <p className="mb-4 text-sm text-muted-foreground">You have not logged any complaints yet.</p>
            <Button asChild variant="outline" size="sm" className="rounded-xl">
              <Link href="/client/log-complaint">
                <Plus className="mr-2 h-4 w-4" /> Log your first complaint
              </Link>
            </Button>
          </div>
        ) : (
          <ComplaintListClient complaints={complaints} />
        )}
      </SectionCard>
    </div>
  );
}
