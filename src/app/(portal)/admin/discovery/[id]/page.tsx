"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { 
  ArrowLeft, CheckCircle2, Briefcase, Loader2, Users, 
  Building, Calendar, ShieldCheck, ClipboardList, PenTool, Clock,
  Globe, Activity, ShieldAlert, Check
} from "lucide-react";
import Link from "next/link";

interface PortfolioSite {
  siteName?: string;
  locationType?: string;
  units?: string;
  occupancy?: string;
  handoverDate?: string;
  notes?: string;
}

interface NextStep {
  action?: string;
  owner?: string;
  dueDate?: string;
  status?: string;
}

interface Report {
    id: string;
    meetingDate: string;
    contactPerson: string;
    meetingLocation: string;
    rgAttendees: string[];
    opportunityType: string;
    sitesDiscussed: number;
    clientObjectives: string;
    painPoints: string;
    clientEmail?: string;
    portfolioSnapshot: PortfolioSite[];
    handoverDocsAvailable: boolean;
    dlpPeriod: string;
    keyOEMWarranties: string;
    snagListKnown: boolean;
    asBuiltDrawings: boolean;
    complianceReqs: string;
    servicesRequired: string[];
    otherServices: string;
    responseTimes: string;
    reportingFrequency: string;
    requiredKPIs: string;
    approvalThresholds: string;
    communicationChannels: string;
    preferredModel: string;
    budgetConstraints: string;
    contractTerm: string;
    startDate: string;
    decisionTimeline: string;
    nextSteps: NextStep[];
    additionalNotes: string;
    preparedBy: string;
    signature: string;
    author: { name: string; email: string };
    createdAt: string;
}

export default function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);
    const [isCreatingJob, setIsCreatingJob] = useState(false);

    useEffect(() => {
        fetchReport();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const fetchReport = async () => {
        try {
            const res = await fetch(`/api/discovery/${id}`);
            if (!res.ok) throw new Error("Failed to fetch report");
            const data = await res.json();
            setReport(data);
        } catch {
        } finally {
            setLoading(false);
        }
    };

    const convertToJob = async () => {
        if (!report) return;
        setIsCreatingJob(true);
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  name: report.contactPerson,
                  email: report.clientEmail || "info@client.com",
                  message: `FROM DISCOVERY REPORT [ID: ${report.id}]:\n\nStrategic Intent: ${report.clientObjectives}\n\nCritical Issues: ${report.painPoints}\n\nRequired Services: ${report.servicesRequired.join(", ")}`,
                  status: "PENDING",
                }),
            });
            if (res.ok) {
                router.push("/admin/inquiries");
            }
        } catch {
        } finally {
            setIsCreatingJob(false);
        }
    };

    if (loading) return (
      <div className="p-24 text-center">
        <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
        <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading Report...</p>
      </div>
    );
    
    if (!report) return (
      <div className="p-24 text-center bg-card border border-dashed border-border rounded-3xl">
        <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Report Not Found</h3>
        <p className="text-muted-foreground mt-2">Report [ID: {id}] could not be retrieved.</p>
        <Link href="/admin/discovery" className="mt-6 inline-flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/10 px-6 py-2.5 rounded-xl border border-primary/20">
           <ArrowLeft className="w-4 h-4" /> Return to List
        </Link>
      </div>
    );


    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            <div className="space-y-8">
                
                {/* TOP NAVIGATION / ACTIONS */}
                <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                  <div className="space-y-4">
                    <Link href="/admin/discovery" className="inline-flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:text-primary transition-colors group">
                      <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" /> Return to Discovery Reports
                    </Link>

                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="bg-foreground text-background text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-xl shadow-foreground/10">
                          Discovery Report
                        </span>
                        <span className="text-muted-foreground font-bold text-xs uppercase tracking-tighter opacity-50">ID: {report.id}</span>
                      </div>

                      <h1 className="text-3xl font-extrabold text-foreground tracking-tight">{report.contactPerson} &mdash; Initial Discovery</h1>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <button
                        onClick={() => window.print()}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-3 bg-muted text-foreground border border-border px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-muted/80 transition-all shadow-sm active:scale-[0.98]"
                    >
                        <PenTool className="w-4 h-4 opacity-60" />
                        Export Statement
                    </button>
                    <button
                        onClick={convertToJob}
                        disabled={isCreatingJob}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-3 bg-primary text-primary-foreground px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-primary/20 active:scale-[0.98] disabled:opacity-50"
                    >
                        {isCreatingJob ? <Loader2 className="animate-spin w-4 h-4" /> : <Briefcase className="w-4 h-4 fill-current" />}
                        Deploy Fleet (Create Job)
                    </button>
                  </div>
                </div>

                {/* MAIN DOCUMENT CORE */}
                <style dangerouslySetInnerHTML={{ __html: `
                    @media print {
                        body * { visibility: hidden !important; }
                        #printable-discovery-report, #printable-discovery-report * { visibility: visible !important; }
                        #printable-discovery-report {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100%;
                            margin: 0;
                            padding: 0;
                            box-shadow: none !important;
                            border: none !important;
                            border-radius: 0 !important;
                            background: white !important;
                            color: black !important;
                        }
                        nav, aside, header, .no-print, #portal-sidebar, #portal-header { display: none !important; }
                    }
                ` }} />

                <div id="printable-discovery-report" className="bg-card rounded-[2.5rem] shadow-2xl border border-border/50 overflow-hidden">
                    {/* DOCUMENT HEADER BANNER */}
                    <div className="bg-foreground px-10 py-12 text-background relative overflow-hidden">
                        <div className="absolute -right-10 -bottom-10 opacity-5">
                            <ClipboardList className="w-64 h-64" />
                        </div>
                        <div className="relative z-10 space-y-6">
                            <div className="flex items-center gap-3 text-primary text-[10px] font-black uppercase tracking-[0.3em] opacity-80">
                                <Activity className="w-4 h-4" /> Property & Infrastructure Assessment
                            </div>
                            <div>
                              <h2 className="text-4xl font-black tracking-tighter leading-none mb-4">Discovery Report Details</h2>

                              <div className="flex flex-wrap gap-8 items-center">
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black text-background/40 uppercase tracking-widest">Origin Date</p>
                                  <p className="font-bold text-sm">{format(new Date(report.meetingDate), "PPPP")}</p>
                                </div>
                                <div className="w-px h-8 bg-background/10"></div>
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black text-background/40 uppercase tracking-widest">Classification</p>
                                  <p className="font-bold text-sm text-primary uppercase">{report.opportunityType}</p>
                                </div>
                                <div className="w-px h-8 bg-background/10"></div>
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black text-background/40 uppercase tracking-widest">Location</p>
                                  <p className="font-bold text-sm">{report.meetingLocation}</p>
                                </div>

                              </div>
                            </div>
                        </div>
                    </div>

                    {/* DOCUMENT BODY */}
                    <div className="p-10 md:p-14 space-y-20 bg-card">
                        
                        {/* THE INTEL GRID */}
                        <div className="grid md:grid-cols-2 gap-10">
                          {/* 1. Meeting Details */}
                          <DocumentSection title="Executive Summary" icon={<Calendar className="text-primary" />}>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                  <StatItem label="Client/Entity" value={report.contactPerson} />
                                  <StatItem label="Client Email" value={report.clientEmail || "UNIDENTIFIED"} />
                                  <StatItem label="RG Attendees" value={report.rgAttendees?.join(", ")} isFullWidth />
                                  <StatItem label="Sites Investigated" value={report.sitesDiscussed.toString()} />
                                  <StatItem label="Record Origin" value={report.author.name} />
                              </div>
                          </DocumentSection>

                          {/* 2. Intent & Pain Points */}
                          <DocumentSection title="Operational Intent" icon={<Users className="text-primary" />}>
                              <div className="space-y-8">
                                  <StatItem label="Strategic Objectives" value={report.clientObjectives} isFullWidth heavy />
                                  <StatItem label="Critical Challenges (Pain Points)" value={report.painPoints} isFullWidth heavy />
                              </div>
                          </DocumentSection>
                        </div>

                        {/* 3. Portfolio Details */}
                        <DocumentSection title="Property Portfolio" icon={<Building className="text-primary" />}>

                            <div className="overflow-x-auto border border-border/50 rounded-3xl shadow-sm bg-muted/5">
                                <table className="w-full text-left min-w-[600px]">
                                    <thead>
                                        <tr className="bg-muted/30 border-b border-border/50">
                                            <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Asset Name</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Asset Category</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Units</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Occupancy</th>
                                        </tr>

                                    </thead>
                                    <tbody className="divide-y divide-border/30">
                                        {report.portfolioSnapshot?.map((site, i) => (
                                            <tr key={i} className="hover:bg-muted/40 transition-colors">
                                                <td className="px-8 py-5 text-sm font-black text-foreground tracking-tight">{site.siteName}</td>
                                                <td className="px-8 py-5 text-xs font-bold text-muted-foreground italic">{site.locationType}</td>
                                                <td className="px-8 py-5 text-sm font-mono font-bold text-foreground">{site.units}</td>
                                                <td className="px-8 py-5 text-right font-black text-primary tracking-tighter text-base">{site.occupancy}</td>
                                            </tr>
                                        ))}
                                        {(!report.portfolioSnapshot || report.portfolioSnapshot.length === 0) && (
                                            <tr><td colSpan={4} className="px-8 py-12 text-center text-muted-foreground font-medium italic">No assets recorded in this sector.</td></tr>
                                        )}

                                    </tbody>
                                </table>
                            </div>
                        </DocumentSection>

                        <div className="grid md:grid-cols-2 gap-10">
                          {/* 4. Compliance & Protocol */}
                          <DocumentSection title="Compliance & Warranties" icon={<ShieldCheck className="text-primary" />}>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                  <StatItem label="Handover Protocol" value={report.handoverDocsAvailable ? "VALIDATED" : "PENDING"} isStatus ok={report.handoverDocsAvailable} />
                                  <StatItem label="DLP Operational Window" value={report.dlpPeriod} />
                                  <StatItem label="Snag List Integrity" value={report.snagListKnown ? "VERIFIED" : "UNKNOWN"} isStatus ok={report.snagListKnown} />
                                  <StatItem label="As-built Schematics" value={report.asBuiltDrawings ? "ACCESSIBLE" : "MISSING"} isStatus ok={report.asBuiltDrawings} />
                                  <StatItem label="OEM Warranty Summary" value={report.keyOEMWarranties} isFullWidth />
                                  <StatItem label="Regulatory Requirements" value={report.complianceReqs} isFullWidth />
                              </div>
                          </DocumentSection>

                          {/* 5. Required Protocols */}
                          <DocumentSection title="Service Protocol Requirements" icon={<CheckCircle2 className="text-primary" />}>
                              <div className="space-y-8">
                                <div className="flex flex-wrap gap-2">
                                    {report.servicesRequired?.map((s) => (
                                        <span key={s} className="px-3 py-1.5 bg-primary/10 text-primary rounded-xl text-[10px] font-black uppercase tracking-widest border border-primary/20 shadow-sm">
                                            {s}
                                        </span>
                                    ))}
                                    {(!report.servicesRequired || report.servicesRequired.length === 0) && <span className="text-muted-foreground italic text-xs">No specific protocols engaged.</span>}
                                </div>
                                {report.otherServices && (
                                    <div className="p-6 bg-muted/20 rounded-2xl border border-border/50 relative overflow-hidden group">
                                        <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-3 opacity-60">Supplemental Requirements</h4>
                                        <p className="text-sm text-foreground font-medium italic leading-relaxed">&quot;{report.otherServices}&quot;</p>
                                    </div>
                                )}
                              </div>
                          </DocumentSection>
                        </div>

                        <div className="grid md:grid-cols-2 gap-10">
                          {/* 6. Performance Indicators */}
                          <DocumentSection title="Performance SLs & KPIs" icon={<Activity className="text-primary" />}>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                  <StatItem label="Response Times" value={report.responseTimes} />
                                  <StatItem label="Reporting Frequency" value={report.reportingFrequency} />
                                  <StatItem label="Key Performance Indicators" value={report.requiredKPIs} isFullWidth />
                                  <StatItem label="Approval Thresholds" value={report.approvalThresholds} isFullWidth />
                                  <StatItem label="Secure Comm Channels" value={report.communicationChannels} />
                              </div>
                          </DocumentSection>

                          {/* 7. Commercial Architecture */}
                          <DocumentSection title="Commercial Framework" icon={<Building className="text-primary" />}>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                  <StatItem label="Engagement Model" value={report.preferredModel} />
                                  <StatItem label="Fiscal Parameters" value={report.budgetConstraints} />
                                  <StatItem label="Operational Term" value={report.contractTerm} />
                                  <StatItem label="Deployment Alpha" value={report.startDate} />
                                  <StatItem label="Decision Horizon" value={report.decisionTimeline} isFullWidth />
                              </div>
                          </DocumentSection>
                        </div>

                        {/* 8. Next Steps - The Execution Board */}
                        <DocumentSection title="Agreed Execution Roadmap" icon={<Clock className="text-primary" />}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {report.nextSteps?.map((step, i) => (
                                    <div key={i} className="flex flex-col p-6 bg-primary/5 rounded-3xl border border-primary/10 shadow-sm hover:shadow-xl hover:shadow-primary/10 transition-all group">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="p-2.5 bg-background rounded-xl shadow-inner border border-border/50">
                                                <CheckCircle2 className="w-5 h-5 text-primary" />
                                            </div>
                                            <span className={`px-3 py-1 bg-background border rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm ${step.status === 'DONE' ? 'text-primary border-primary/30' : 'text-muted-foreground'}`}>
                                                {step.status}
                                            </span>
                                        </div>
                                        <div className="space-y-4">
                                            <p className="font-extrabold text-foreground tracking-tight text-lg leading-tight group-hover:text-primary transition-colors">{step.action}</p>
                                            <div className="pt-4 border-t border-primary/10 flex items-center justify-between">
                                              <div className="flex flex-col">
                                                <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Owner</span>
                                                <span className="text-xs font-bold text-foreground">{step.owner}</span>
                                              </div>
                                              <div className="flex flex-col items-end">
                                                <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Target Date</span>
                                                <span className="text-xs font-mono font-bold text-foreground">{step.dueDate}</span>
                                              </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {(!report.nextSteps || report.nextSteps.length === 0) && (
                                    <p className="col-span-full text-muted-foreground/50 font-bold italic text-center p-10 border border-dashed border-border rounded-3xl">No actionable tactical units defined.</p>
                                )}
                            </div>
                        </DocumentSection>

                        {/* 9. Additional Notes */}
                        <DocumentSection title="Notes" icon={<PenTool className="text-primary" />}>
                            <div className="p-10 bg-muted/20 rounded-4xl border border-border/50 relative overflow-hidden">
                                <p className="text-foreground/80 font-medium text-lg italic leading-relaxed relative z-10">&quot;{report.additionalNotes || "No supplemental notes recorded for this briefing."}&quot;</p>
                            </div>
                        </DocumentSection>


                        {/* FINAL SIGN-OFF */}
                        <div className="pt-20 border-t border-border/30">
                            <div className="grid md:grid-cols-2 gap-16">
                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-50">Prepared By</h4>
                                    <div className="flex items-center gap-5">
                                      <div className="w-16 h-16 bg-foreground text-background rounded-2xl flex items-center justify-center shadow-2xl">
                                        <span className="text-3xl font-black">{report.preparedBy?.[0]?.toUpperCase() || "R"}</span>
                                      </div>
                                      <div>
                                        <p className="text-2xl font-black text-foreground tracking-tighter leading-none mb-1">{report.preparedBy || "Staff Member"}</p>
                                        <p className="text-[10px] font-black text-primary uppercase tracking-widest">Raymond Gray Staff</p>
                                      </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-50">Signature</h4>
                                    <div className="relative group/sig">
                                      <div className="absolute -inset-4 bg-primary/5 rounded-4xl opacity-0 group-hover/sig:opacity-100 transition-opacity"></div>
                                      <div className="p-8 border-b-4 border-foreground text-center relative z-10 italic text-4xl text-foreground font-serif tracking-tighter shadow-sm">
                                          {report.signature || "Signed Electronically"}
                                      </div>
                                    </div>
                                    <div className="flex justify-between items-center text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] opacity-40 px-2">
                                        <span className="flex items-center gap-2"><Globe className="w-3 h-3" /> Signed Electronically</span>
                                        <span className="flex items-center gap-2"><Clock className="w-3 h-3" /> {format(new Date(report.createdAt), "PPP p")}</span>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30">
              Raymond Gray Discovery Portal
            </p>

        </div>
    );
}

function DocumentSection({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20 shadow-sm">
                    {icon}
                </div>
                <h3 className="text-xl font-black text-foreground uppercase tracking-widest text-[13px]">{title}</h3>
                <div className="h-px bg-border flex-1 ml-4 opacity-50"></div>
            </div>
            {children}
        </div>
    );
}

function StatItem({ label, value, isFullWidth = false, isStatus = false, ok = false, heavy = false }: { label: string; value: React.ReactNode; isFullWidth?: boolean; isStatus?: boolean; ok?: boolean; heavy?: boolean }) {
    return (
        <div className={`${isFullWidth ? "col-span-full" : "col-span-1"}`}>
            <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2 opacity-50">{label}</h4>
            <div className={`text-foreground ${isStatus ? "flex items-center" : ""}`}>
                {isStatus ? (
                    <div className={`inline-flex items-center gap-2.5 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-sm border ${ok ? "bg-primary/20 text-primary border-primary/30" : "bg-destructive/10 text-destructive border-destructive/20"}`}>
                        {ok ? <Check className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                        {value}
                    </div>
                ) : (
                    <p className={`font-bold tracking-tight text-sm leading-relaxed whitespace-pre-wrap ${heavy ? "text-lg text-foreground/90 font-extrabold italic" : ""}`}>
                      {value || "—"}
                    </p>
                )}
            </div>
        </div>
    );
}
