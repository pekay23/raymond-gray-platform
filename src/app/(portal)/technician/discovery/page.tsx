import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { format } from "date-fns";
import { FileText, Plus, ShieldCheck, ArrowRight, User, Calendar, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default async function TechnicianDiscoveryPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  const session = await auth();
  const { search } = await searchParams;

  if (!session || session.user.role !== "TECHNICIAN") {
    return (
      <div className="p-12 text-center bg-card border border-border rounded-3xl animate-in fade-in duration-500">
        <ShieldCheck className="w-12 h-12 text-destructive mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Access Denied</h3>
        <p className="text-muted-foreground mt-2">You do not have permission to view this page.</p>
      </div>
    );
  }

  const reports = await prisma.discoveryReport.findMany({
    where: {
      authorId: session.user.id,
      OR: search
        ? [
            { contactPerson: { contains: search, mode: "insensitive" } },
            { opportunityType: { contains: search, mode: "insensitive" } },
          ]
        : undefined,
    },
    include: {
      client: {
        select: { name: true, email: true }
      }
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto pb-20">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Discovery History</h1>
          <p className="text-muted-foreground font-medium mt-1">
            Reports and site assessments you have authored.
          </p>
        </div>
        <Button asChild size="lg" className="w-full md:w-auto gap-3 px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-[0.98]">
          <Link href="/technician/discovery/new">
            <Plus className="w-4 h-4" />
            New Report
          </Link>
        </Button>
      </div>

      {reports.length === 0 && !search ? (
        <div className="bg-card rounded-3xl border border-border/50 p-20 text-center shadow-sm">
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FileText className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No Intel Records Found</h3>
          <p className="text-muted-foreground mt-2 font-medium max-w-md mx-auto">
            You haven&apos;t submitted any discovery reports yet. When you conduct site assessments, they will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] w-48">Date</TableHead>
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Client Contact</TableHead>
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Opportunity Type</TableHead>
                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right w-24">Link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id} className="group hover:bg-muted/30">
                  <TableCell className="p-5">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-3.5 h-3.5 text-muted-foreground opacity-40" />
                      <span className="text-xs font-bold text-muted-foreground tabular-nums">
                        {format(new Date(report.meetingDate), "MMM d, yyyy")}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center border border-foreground/10 group-hover:scale-105 transition-transform">
                        <User className="w-5 h-5 text-foreground opacity-60" />
                      </div>
                      <div>
                        <div className="font-extrabold text-foreground text-sm tracking-tight">
                          {report.contactPerson || "Unnamed Client"}
                        </div>
                        {report.client && (
                          <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest opacity-60 mt-0.5">
                            Registered
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="p-5">
                    {report.opportunityType ? (
                      <div className="flex items-center gap-3">
                        <Briefcase className="w-3.5 h-3.5 text-primary opacity-50" />
                        <span className="bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                          {report.opportunityType}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">None specified</span>
                    )}
                  </TableCell>
                  <TableCell className="p-5 text-right">
                    <Button variant="outline" size="icon" asChild className="h-10 w-10 rounded-xl hover:text-primary hover:border-primary/50 hover:bg-primary/5">
                      <Link href={`/technician/discovery/${report.id}`}>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover/button:translate-x-1" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {reports.length === 0 && search && (
                <TableRow>
                  <TableCell colSpan={4} className="p-8 text-center text-sm text-muted-foreground font-medium">
                    No reports match your search query.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
      
      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 pb-10">
        Raymond Gray Reports
      </p>
    </div>
  );
}
