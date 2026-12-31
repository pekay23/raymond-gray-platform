"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Search, Loader2, RefreshCcw, ClipboardList, Sparkles, AlertTriangle, AlertCircle, CheckCircle, MapPin, User, Clock, FileText, Camera } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Pagination } from "@/components/portal/Pagination";
import { ListLoadingBar } from "@/components/portal/ListLoadingBar";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface ComplaintItem {
  id: string;
  ref: string;
  title: string;
  description: string | null;
  location: string | null;
  type: string | null;
  priority: string;
  status: string;
  createdAt: string;
  reporterName: string | null;
  reporterUnit: string | null;
  reporterEmail: string | null;
  aiScore: number | null;
  aiAction: string | null;
  aiDepartment: string | null;
  aiSla: string | null;
  photoUrls: string[];
  task: { id: string; ref: string; status: string } | null;
}

export default function AdminComplaintsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  const [stats, setStats] = useState({ total: 0, open: 0, critical: 0, resolved: 0 });
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintItem | null>(null);

  useEffect(() => {
    fetch("/api/admin/complaints/stats")
      .then(r => r.json())
      .then(data => setStats(data))
      .catch(console.error);
  }, []);

  const { data: complaints, total, totalPages, loading: isLoading, refetch } = usePaginatedList<ComplaintItem>(
    "/api/admin/complaints",
    { page, limit: PAGE_SIZE, q: searchTerm, status: statusFilter === "ALL" ? undefined : statusFilter }
  );

  const handleRaiseWorkOrder = async (complaint: ComplaintItem) => {
    // Navigate to tasks creation or API call to convert
    window.location.href = `/admin/tasks?create=true&ref=${complaint.ref}`;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Complaints Register</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage all facility and estate complaints.</p>
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={refetch}
          disabled={isLoading}
          className="rounded-xl"
        >
          <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5 flex items-center gap-4 bg-background border-border/50 shadow-sm rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <ClipboardList className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 bg-background border-border/50 shadow-sm rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Open</p>
            <p className="text-2xl font-bold">{stats.open}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 bg-background border-border/50 shadow-sm rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Critical</p>
            <p className="text-2xl font-bold">{stats.critical}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 bg-background border-border/50 shadow-sm rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Resolved</p>
            <p className="text-2xl font-bold">{stats.resolved}</p>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex gap-2 p-1.5 bg-muted/40 rounded-2xl overflow-x-auto md:flex-wrap md:overflow-visible no-scrollbar w-fit">
          {[
            { value: "ALL", label: "All Complaints" },
            { value: "OPEN", label: "Open" },
            { value: "IN_PROGRESS", label: "In Progress" },
            { value: "RESOLVED", label: "Resolved" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => { setStatusFilter(tab.value); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-[13px] font-bold whitespace-nowrap transition-all ${
                statusFilter === tab.value 
                  ? 'bg-background text-foreground shadow-sm ring-1 ring-border/50' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading && complaints.length === 0 ? (
          <div className="p-24 text-center">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading complaints...</p>
          </div>
        ) : (
          <Card className="relative p-0 overflow-hidden shadow-sm border-border/60 rounded-2xl">
            <ListLoadingBar active={isLoading} />
            <div className="flex items-center gap-3 border-b border-border/60 px-5 py-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                <Input value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }} placeholder="Search complaints..." className="h-10 rounded-xl pl-10" />
              </div>
            </div>
            
            {complaints.length === 0 ? (
              <div className="p-16 text-center">
                <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <ClipboardList className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">No complaints found</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Try adjusting your search or filter settings.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-muted/30">
                      <TableRow>
                        <TableHead className="font-semibold w-[120px]">Reference</TableHead>
                        <TableHead className="font-semibold">Title</TableHead>
                        <TableHead className="font-semibold">Reporter</TableHead>
                        <TableHead className="font-semibold">Priority</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">AI Match</TableHead>
                        <TableHead className="font-semibold text-right">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {complaints.map((c) => (
                        <TableRow 
                          key={c.id} 
                          className="hover:bg-muted/30 cursor-pointer transition-colors"
                          onClick={() => setSelectedComplaint(c)}
                        >
                          <TableCell className="font-medium text-foreground">{c.ref}</TableCell>
                          <TableCell>
                            <div className="font-medium text-foreground">{c.title}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">{c.type || "General"}</div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {c.reporterName || "Unknown"}
                            {c.reporterUnit && <span className="block text-xs opacity-70">{c.reporterUnit}</span>}
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                              c.priority === "CRITICAL" ? "bg-destructive/10 text-destructive" :
                              c.priority === "HIGH" ? "bg-orange-500/10 text-orange-500" :
                              "bg-primary/10 text-primary"
                            }`}>
                              {c.priority}
                            </span>
                          </TableCell>
                          <TableCell>
                             <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-secondary-foreground">
                              {c.status.replace("_", " ")}
                            </span>
                          </TableCell>
                          <TableCell>
                            {c.aiScore ? (
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400">
                                <Sparkles className="w-3.5 h-3.5" />
                                {c.aiScore}%
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-xs">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground text-sm">
                            {format(new Date(c.createdAt), "MMM d, yyyy")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {totalPages > 1 && (
                  <div className="border-t border-border/60 bg-muted/10 p-4">
                    <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPageChange={setPage} />
                  </div>
                )}
              </>
            )}
          </Card>
        )}
      </div>

      <Dialog open={!!selectedComplaint} onOpenChange={(o) => !o && setSelectedComplaint(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden rounded-[24px]">
          <div className="bg-muted/30 px-6 py-4 border-b border-border/50 flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                {selectedComplaint?.ref}
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                  selectedComplaint?.priority === "CRITICAL" ? "bg-destructive/10 text-destructive" :
                  selectedComplaint?.priority === "HIGH" ? "bg-orange-500/10 text-orange-500" :
                  "bg-primary/10 text-primary"
                }`}>
                  {selectedComplaint?.priority}
                </span>
              </DialogTitle>
              <DialogDescription className="mt-1 text-base text-foreground font-medium">
                {selectedComplaint?.title}
              </DialogDescription>
            </div>
            <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-wider text-secondary-foreground">
              {selectedComplaint?.status.replace("_", " ")}
            </span>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-6">
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Description
                </h4>
                <p className="text-sm leading-relaxed bg-muted/30 p-4 rounded-xl">
                  {selectedComplaint?.description || "No description provided."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <User className="w-3.5 h-3.5" /> Reporter
                  </h4>
                  <p className="text-sm font-medium">{selectedComplaint?.reporterName || "Unknown"}</p>
                  {selectedComplaint?.reporterEmail && <p className="text-xs text-muted-foreground">{selectedComplaint.reporterEmail}</p>}
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <MapPin className="w-3.5 h-3.5" /> Location
                  </h4>
                  <p className="text-sm font-medium">{selectedComplaint?.location || "Not specified"}</p>
                  {selectedComplaint?.reporterUnit && <p className="text-xs text-muted-foreground">Unit: {selectedComplaint.reporterUnit}</p>}
                </div>
                <div className="space-y-1 mt-2">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <Clock className="w-3.5 h-3.5" /> Reported On
                  </h4>
                  <p className="text-sm font-medium">
                    {selectedComplaint ? format(new Date(selectedComplaint.createdAt), "PPP 'at' p") : ""}
                  </p>
                </div>
              </div>

              {selectedComplaint?.photoUrls && selectedComplaint.photoUrls.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Camera className="w-4 h-4" /> Photos
                  </h4>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {selectedComplaint.photoUrls.map((url, i) => (
                      <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden bg-muted border border-border/50 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={`Complaint photo ${i+1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-2">
              <div className="bg-purple-500/5 p-5 rounded-2xl border border-purple-500/20 space-y-5 h-full">
                <h3 className="font-bold flex items-center gap-2 text-purple-600 dark:text-purple-400 text-lg">
                  <Sparkles className="w-5 h-5" /> AI Insights
                </h3>
                
                {selectedComplaint?.aiScore ? (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground font-medium">Confidence Match</span>
                        <span className="font-bold text-purple-600 dark:text-purple-400">{selectedComplaint.aiScore}%</span>
                      </div>
                      <div className="w-full bg-purple-500/10 rounded-full h-2.5 overflow-hidden">
                        <div 
                          className="bg-purple-500 h-full rounded-full transition-all duration-1000 ease-out" 
                          style={{ width: `${selectedComplaint.aiScore}%` }} 
                        />
                      </div>
                    </div>

                    <div className="grid gap-3">
                      <div className="bg-background/50 p-3 rounded-xl border border-border/50 flex justify-between items-center">
                        <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Classification</span>
                        <span className="text-sm font-medium">{selectedComplaint.type || "General"}</span>
                      </div>
                      <div className="bg-background/50 p-3 rounded-xl border border-border/50 flex justify-between items-center">
                        <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Department</span>
                        <span className="text-sm font-medium">{selectedComplaint.aiDepartment || "Unassigned"}</span>
                      </div>
                      <div className="bg-background/50 p-3 rounded-xl border border-border/50 flex justify-between items-center">
                        <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Target SLA</span>
                        <span className="text-sm font-medium">{selectedComplaint.aiSla || "Standard"}</span>
                      </div>
                    </div>

                    {selectedComplaint.aiAction && (
                      <div className="bg-purple-500/10 border border-purple-500/20 p-4 rounded-xl">
                        <h4 className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">Recommended Action</h4>
                        <p className="text-sm text-purple-900 dark:text-purple-100">{selectedComplaint.aiAction}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Sparkles className="w-8 h-8 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No AI insights available for this complaint.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-muted/30 px-6 py-4 border-t border-border/50 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setSelectedComplaint(null)}>Close</Button>
            {selectedComplaint?.task ? (
              <Button onClick={() => window.location.href = `/admin/tasks?ref=${selectedComplaint.task!.ref}`}>
                View Work Order {selectedComplaint.task.ref}
              </Button>
            ) : (
              <Button onClick={() => handleRaiseWorkOrder(selectedComplaint!)}>
                Raise Work Order
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
