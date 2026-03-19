"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { FileText, Plus, Loader2, Search, ArrowRight, User, Calendar, Briefcase } from "lucide-react";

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

    useEffect(() => {
        setSearchTerm(querySearch);
    }, [querySearch]);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const res = await fetch("/api/discovery");
            if (!res.ok) throw new Error("Failed to fetch reports");
            const data = await res.json();
            setReports(data || []);
        } catch (err: unknown) {
            if (err instanceof Error) setError(err.message);
            else setError("An unknown error occurred");
        } finally {
            setLoading(false);
        }
    };

    const filteredReports = reports.filter(r => 
        r.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.opportunityType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.author.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* HEADER SECTION */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Reports</h1>
                    <p className="text-muted-foreground font-medium mt-1">View and manage discovery reports.</p>
                </div>
                <Link
                    href="/admin/discovery/new"
                    className="w-full md:w-auto flex items-center justify-center gap-3 bg-primary text-primary-foreground px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-primary/20 active:scale-[0.98]"
                >
                    <Plus className="w-4 h-4" />
                    New Report
                </Link>
            </div>

            {/* SEARCH & FILTER BAR */}
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <input
                  type="text"
                  placeholder="Search reports by client, type, or author..."
                  className="w-full pl-11 pr-4 py-3 bg-card border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm font-medium"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {error && (
                <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-xl text-sm font-black uppercase tracking-widest flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-destructive animate-pulse"></span>
                    Sync Error: {error}
                </div>
            )}

            {loading ? (
                <div className="p-24 text-center">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading reports...</p>
                </div>
            ) : filteredReports.length === 0 ? (
                <div className="bg-card rounded-3xl border border-border/50 p-20 text-center shadow-sm">
                    <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <FileText className="w-8 h-8 text-muted-foreground/30" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">No Intel Records Found</h3>
                    <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">The discovery archives are currently empty or no records match your query.</p>
                </div>
            ) : (
                <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
                    <div className="w-full overflow-x-auto no-scrollbar">
                        <table className="w-full text-left border-collapse min-w-[900px]">
                            <thead>
                                <tr className="border-b border-border/50 bg-muted/20">
                                    <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Date</th>
                                    <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Client</th>
                                    <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Type</th>
                                    <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Author</th>
                                    <th className="p-5 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] text-right">Access</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/30">
                                {filteredReports.map((report) => (
                                    <tr key={report.id} className="group hover:bg-muted/30 transition-colors">
                                        <td className="p-5">
                                          <div className="flex items-center gap-3">
                                            <Calendar className="w-3.5 h-3.5 text-muted-foreground opacity-40" />
                                            <span className="text-xs font-bold text-muted-foreground tabular-nums">
                                              {format(new Date(report.meetingDate), "PPP")}
                                            </span>
                                          </div>
                                        </td>
                                        <td className="p-5">
                                          <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center border border-foreground/10 group-hover:scale-105 transition-transform">
                                              <User className="w-5 h-5 text-foreground opacity-60" />
                                            </div>
                                            <div>
                                              <div className="font-extrabold text-foreground text-sm tracking-tight">{report.contactPerson}</div>
                                              <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest opacity-60">Verified Identity</div>
                                            </div>
                                          </div>
                                        </td>
                                        <td className="p-5">
                                          <div className="flex items-center gap-3">
                                            <Briefcase className="w-3.5 h-3.5 text-primary opacity-50" />
                                            <span className="bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                                                {report.opportunityType}
                                            </span>
                                          </div>
                                        </td>
                                        <td className="p-5">
                                          <div className="flex items-center gap-3">
                                            <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-[10px] font-black text-muted-foreground border border-border">
                                              {report.author.name[0].toUpperCase()}
                                            </div>
                                            <span className="text-sm font-bold text-foreground/80 tracking-tight">{report.author.name}</span>
                                          </div>
                                        </td>
                                        <td className="p-5 text-right">
                                            <Link
                                                href={`/admin/discovery/${report.id}`}
                                                className="inline-flex items-center justify-center h-10 w-10 bg-card border border-border text-muted-foreground rounded-xl hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all shadow-sm group/btn"
                                            >
                                                <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            
            <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 pb-10">
              Raymond Gray Reports
            </p>
        </div>
    );
}
