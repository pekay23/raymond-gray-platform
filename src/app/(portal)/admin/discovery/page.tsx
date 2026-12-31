"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { FileText, Plus, Loader2, Search, ArrowRight, User, Calendar, Briefcase } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

interface Report {
    id: string;
    meetingDate: string;
    contactPerson: string;
    opportunityType: string;
    createdAt: string;
    author: { name: string; email: string };
}

import { useSearchParams } from "next/navigation";

export default function DiscoveryReportsPage() {
    const searchParams = useSearchParams();
    const querySearch = searchParams.get("search") || "";
    
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const [searchTerm, setSearchTerm] = useState(querySearch);
    const [debouncedSearch, setDebouncedSearch] = useState(querySearch);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Standard 400ms search debounce
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedSearch(searchTerm), 400);
        return () => clearTimeout(handler);
    }, [searchTerm]);

    // Reset to page 1 on search change
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPage(1);
    }, [debouncedSearch]);

    useEffect(() => {
        const loadReports = async () => {
            setLoading(true);
            try {
                const q = new URLSearchParams({
                    search: debouncedSearch,
                    page: page.toString()
                });
                const res = await fetch(`/api/discovery?${q.toString()}`);
                if (!res.ok) throw new Error("Failed to retrieve reports");
                const json = await res.json();
                setReports(json.data || []);
                setTotalPages(json.meta?.totalPages || 1);
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "An unknown network error occurred");
            } finally {
                setLoading(false);
            }
        };
        loadReports();
    }, [debouncedSearch, page]);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* HEADER SECTION */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Site Audits</h1>
                    <p className="text-muted-foreground font-medium mt-1">All site audit reports and facility review notes.</p>
                </div>
                <Button asChild size="lg" className="w-full md:w-auto gap-3 px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-[0.98]">
                    <Link href="/admin/discovery/new">
                        <Plus className="w-4 h-4" />
                        New Report
                    </Link>
                </Button>
            </div>

            {/* SEARCH & FILTER BAR */}
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <Input
                  type="text"
                  placeholder="Search reports by client, type, or author..."
                  className="pl-11 h-11 rounded-xl"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {error && (
                <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-xl text-sm font-black uppercase tracking-widest flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-destructive animate-pulse"></span>
                    Error: {error}
                </div>
            )}

            {loading ? (
                <div className="p-24 text-center">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading reports...</p>
                </div>
            ) : reports.length === 0 ? (
                <Card className="rounded-3xl p-20 text-center">
                    <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <FileText className="w-8 h-8 text-muted-foreground/30" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">No Reports Found</h3>
                    <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">There are no reports recorded matching your query.</p>
                </Card>
            ) : (
                <div className="space-y-6">
                  {/* Desktop View */}
                  <div className="hidden md:block overflow-hidden rounded-2xl border border-border/50 shadow-sm bg-card">
                    <Table className="min-w-[900px]">
                        <TableHeader>
                            <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Date</TableHead>
                                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Client</TableHead>
                                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Type</TableHead>
                                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Author</TableHead>
                                <TableHead className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right">View</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {reports.map((report) => (
                                <TableRow key={report.id} className="group hover:bg-muted/30">
                                    <TableCell className="p-5">
                                      <div className="flex items-center gap-3">
                                        <Calendar className="w-3.5 h-3.5 text-muted-foreground opacity-40" />
                                        <span className="text-xs font-bold text-muted-foreground tabular-nums">
                                          {format(new Date(report.meetingDate), "PPP")}
                                        </span>
                                      </div>
                                    </TableCell>
                                    <TableCell className="p-5">
                                      <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center border border-foreground/10 group-hover:scale-105 transition-transform">
                                          <User className="w-5 h-5 text-foreground opacity-60" />
                                        </div>
                                        <div>
                                          <div className="font-extrabold text-foreground text-sm tracking-tight">{report.contactPerson}</div>
                                          <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest opacity-60">Confirmed Contact</div>
                                        </div>
                                      </div>
                                    </TableCell>
                                    <TableCell className="p-5">
                                      <div className="flex items-center gap-3">
                                        <Briefcase className="w-3.5 h-3.5 text-primary opacity-50" />
                                        <span className="bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                                            {report.opportunityType}
                                        </span>
                                      </div>
                                    </TableCell>
                                    <TableCell className="p-5">
                                      <div className="flex items-center gap-3">
                                        <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-[10px] font-black text-muted-foreground border border-border">
                                          {report.author.name[0].toUpperCase()}
                                        </div>
                                        <span className="text-sm font-bold text-foreground/80 tracking-tight">{report.author.name}</span>
                                      </div>
                                    </TableCell>
                                    <TableCell className="p-5 text-right">
                                        <Button variant="outline" size="icon" asChild className="h-10 w-10 rounded-xl hover:text-primary hover:border-primary/50 hover:bg-primary/5" aria-label="View report">
                                            <Link href={`/admin/discovery/${report.id}`}>
                                                <ArrowRight className="w-4 h-4 transition-transform group-hover/button:translate-x-1" />
                                            </Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                  </div>

                  {/* Mobile Responsive Flow Cards */}
                  <div className="md:hidden space-y-4">
                      {reports.map((report) => (
                          <Link key={report.id} href={`/admin/discovery/${report.id}`} className="block bg-card border border-border rounded-2xl p-5 active:scale-[0.99] transition-all duration-200 shadow-sm">
                              <div className="flex justify-between items-start mb-4">
                                  <div>
                                      <p className="text-sm font-extrabold text-foreground tracking-tight">{report.contactPerson}</p>
                                      <p className="text-[11px] font-medium text-muted-foreground mt-0.5">{format(new Date(report.meetingDate), "PPP")}</p>
                                  </div>
                                  <span className="bg-primary/10 text-primary text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg">
                                      {report.opportunityType}
                                  </span>
                              </div>
                              <div className="pt-4 border-t border-border/50 flex justify-between items-center">
                                  <div className="flex items-center gap-2">
                                      <div className="w-5 h-5 bg-muted rounded-full flex items-center justify-center text-[8px] font-bold text-muted-foreground border border-border">
                                          {report.author.name[0]}
                                      </div>
                                      <span className="text-xs font-semibold text-muted-foreground">{report.author.name}</span>
                                  </div>
                                  <ArrowRight className="w-4 h-4 text-primary opacity-60" />
                              </div>
                          </Link>
                      ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                      <div className="flex justify-between items-center pt-4 border-t border-border/30">
                          <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">
                              Page {page} of {totalPages}
                          </p>
                          <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                disabled={page === 1}
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                className="rounded-xl h-9 text-[10px] font-black uppercase tracking-widest"
                              >
                                Prev
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                disabled={page >= totalPages}
                                onClick={() => setPage(p => p + 1)}
                                className="rounded-xl h-9 text-[10px] font-black uppercase tracking-widest"
                              >
                                Next
                              </Button>
                          </div>
                      </div>
                  )}
                </div>
            )}

            <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 pb-10">
              Raymond Gray Reports
            </p>
        </div>
    );
}
