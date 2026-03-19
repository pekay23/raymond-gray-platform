import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FileText, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { RequestsTable } from "@/components/client/RequestsTable";

export default async function ClientRequestsPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  const session = await auth();
  const { search } = await searchParams;

  if (!session) {
    return (
      <div className="p-12 text-center bg-card border border-border rounded-3xl animate-in fade-in duration-500">
        <ShieldCheck className="w-12 h-12 text-destructive mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Access Denied</h3>
        <p className="text-muted-foreground mt-2">You do not have permission to view this page.</p>
      </div>
    );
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
    ...vehicleBookings.map((v: any) => ({
      id: v.id,
      createdAt: v.createdAt,
      status: v.status,
      message: `[Vehicle Repair] ${v.vehicleMake} ${v.vehicleModel} - ${v.serviceType}`,
    }))
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto pb-20">

      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">My Requests</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {allRequests.length} request{allRequests.length !== 1 ? "s" : ""}. Click any row to view full details.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/services">
            <Plus className="w-4 h-4 mr-1.5" />
            New Request
          </Link>
        </Button>
      </div>

      {allRequests.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-16 text-center">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-6 h-6 text-muted-foreground/50" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">No Requests Yet</h3>
          <p className="text-sm text-muted-foreground mb-4">You haven&apos;t submitted any service requests yet.</p>
          <Button asChild variant="outline" size="sm">
            <Link href="/services">
              <Plus className="w-4 h-4 mr-1.5" /> Create a Request
            </Link>
          </Button>
        </div>
      ) : (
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
      )}
    </div>
  );
}
