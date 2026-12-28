import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FileText } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { RequestsTable } from "@/components/client/RequestsTable";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
export default async function ClientRequestsPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  const session = await auth();
  const { search } = await searchParams;

  if (!session) {
    redirect("/signin?callbackUrl=/client/requests");
  }

  const inquiries = await prisma.inquiry.findMany({
    where: {
      email: session.user.email || "",
      OR: search
        ? [
            { name: { contains: search, mode: "insensitive" } },
            { message: { contains: search, mode: "insensitive" } },
          ]
        : undefined,
    },
    orderBy: { createdAt: "desc" },
  });

  const vehicleBookings = await prisma.vehicleBooking.findMany({
    where: { email: session.user.email || "" },
    orderBy: { createdAt: 'desc' }
  });

  // Combine and format
  const allRequests = [
    ...inquiries.map(i => ({
      id: i.id,
      createdAt: i.createdAt,
      status: i.status,
      message: i.message,
    })),
    ...vehicleBookings.map((v) => ({
      id: v.id,
      createdAt: v.createdAt,
      status: v.status,
      message: `[Vehicle Repair] ${v.vehicleMake} ${v.vehicleModel} - ${v.serviceType}`,
    }))
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">

      {/* Header */}
      <PageHeader title="My Requests" subtitle={`${allRequests.length} request${allRequests.length !== 1 ? "s" : ""}. Click any card to view full details.`}>
        <Button asChild className="gap-2 rounded-xl font-bold">
          <Link href="/client/requests/new">
            <Plus className="w-4 h-4" /> New Request
          </Link>
        </Button>
      </PageHeader>

      {allRequests.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-16 text-center">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-6 h-6 text-muted-foreground/50" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">No Requests Yet</h3>
          <p className="text-sm text-muted-foreground mb-4">You haven&apos;t submitted any service requests yet.</p>
          <Button asChild variant="outline" size="sm">
            <Link href="/client/requests/new">
              <Plus className="w-4 h-4 mr-1.5" /> Create a Request
            </Link>
          </Button>
        </div>
      ) : (
        <SectionCard title="Recent Requests" icon={FileText}>
          <RequestsTable requests={allRequests.map(req => ({
            id: req.id,
            name: null,
            email: session.user.email || null,
            phone: null,
            message: req.message,
            status: req.status,
            createdAt: req.createdAt,
            latitude: null,
            longitude: null
          }))} />
        </SectionCard>
      )}
    </div>
  );
}
