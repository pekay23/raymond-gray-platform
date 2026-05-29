"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText, MapPin, Clock, Camera, Sparkles } from "lucide-react";

export type ComplaintItem = {
  id: string;
  ref: string;
  title: string;
  description?: string | null;
  location?: string | null;
  priority: string;
  status: string;
  createdAt: Date | string;
  photoUrls?: string[];
  supervisorNotes?: string | null;
  [key: string]: unknown;
};
export function ComplaintListClient({ complaints }: { complaints: ComplaintItem[] }) {
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintItem | null>(null);

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border/50 bg-muted/20">
              <TableHead className="py-4 pl-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-24">Ref</TableHead>
              <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-full">Issue</TableHead>
              <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Priority</TableHead>
              <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Status</TableHead>
              <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {complaints.map((c) => (
              <TableRow 
                key={c.id} 
                className="group hover:bg-muted/30 border-b border-border/50 cursor-pointer transition-colors"
                onClick={() => setSelectedComplaint(c)}
              >
                <TableCell className="pl-4 font-mono text-xs text-muted-foreground font-bold">
                  {c.ref}
                </TableCell>
                <TableCell className="max-w-xs">
                  <div className="text-sm font-bold text-foreground line-clamp-1">{c.title}</div>
                  {c.location && <div className="text-xs text-muted-foreground mt-1 flex items-center">{c.location}</div>}
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    c.priority === "CRITICAL" ? "bg-red-500/10 text-red-600 border-red-500/30" :
                    c.priority === "HIGH" ? "bg-orange-500/10 text-orange-600 border-orange-500/30" :
                    "bg-blue-500/10 text-blue-600 border-blue-500/30"
                  }`}>
                    {c.priority}
                  </span>
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                    c.status === "OPEN" ? "bg-coral-500/10 text-coral-600 border-coral-500/30" :
                    c.status === "IN_PROGRESS" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" :
                    c.status === "RESOLVED" || c.status === "CLOSED" ? "bg-green-500/10 text-green-600 border-green-500/30" :
                    "bg-primary/10 text-primary border-primary/30"
                  }`}>
                    {c.status.replace("_", " ")}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap text-xs text-muted-foreground font-medium">
                  {format(new Date(c.createdAt), "MMM d, yyyy")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile View */}
      <div className="flex flex-col gap-4 p-4 md:hidden">
        {complaints.map((c) => (
          <div 
            key={c.id} 
            className="p-4 rounded-xl border border-border/50 bg-card shadow-sm cursor-pointer"
            onClick={() => setSelectedComplaint(c)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold text-muted-foreground">{c.ref}</span>
              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                c.status === "OPEN" ? "bg-coral-500/10 text-coral-600 border-coral-500/30" :
                c.status === "IN_PROGRESS" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" :
                c.status === "RESOLVED" || c.status === "CLOSED" ? "bg-green-500/10 text-green-600 border-green-500/30" :
                "bg-primary/10 text-primary border-primary/30"
              }`}>
                {c.status.replace("_", " ")}
              </span>
            </div>
            <h3 className="font-bold text-sm mb-1">{c.title}</h3>
            {c.location && <p className="text-xs text-muted-foreground mb-3">{c.location}</p>}
            
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/50">
              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    c.priority === "CRITICAL" ? "bg-red-500/10 text-red-600 border-red-500/30" :
                    c.priority === "HIGH" ? "bg-orange-500/10 text-orange-600 border-orange-500/30" :
                    "bg-blue-500/10 text-blue-600 border-blue-500/30"
                  }`}>
                {c.priority}
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                {format(new Date(c.createdAt), "MMM d, yyyy")}
              </span>
            </div>
          </div>
        ))}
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
              {selectedComplaint?.status?.replace("_", " ")}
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
                    <MapPin className="w-3.5 h-3.5" /> Location
                  </h4>
                  <p className="text-sm font-medium">{selectedComplaint?.location || "Not specified"}</p>
                </div>
                <div className="space-y-1">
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
                    {selectedComplaint.photoUrls.map((url: string, i: number) => (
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
                  <Sparkles className="w-5 h-5" /> Status Updates
                </h3>
                
                <div className="space-y-4">
                  {selectedComplaint?.supervisorNotes ? (
                    <div className="bg-background/50 p-4 rounded-xl border border-border/50">
                      <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Manager Notes</h4>
                      <p className="text-sm">{selectedComplaint.supervisorNotes}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No updates available yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-muted/30 px-6 py-4 border-t border-border/50 flex justify-end">
            <Button variant="ghost" onClick={() => setSelectedComplaint(null)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
