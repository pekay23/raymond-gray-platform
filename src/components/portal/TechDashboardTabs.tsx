"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Clock, ArrowRight, Briefcase, MapPin, MoreHorizontal } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export type JobType = "Service" | "Vehicle" | "Work Order";

export interface DashboardJob {
  id: string;
  createdAt: Date;
  status: string;
  name: string;
  message: string;
  type: JobType;
  detailLink: string;
  location: string | null;
}

export function TechDashboardTabs({ initialJobs }: { initialJobs: DashboardJob[] }) {
  const [activeTab, setActiveTab] = useState<string>("all");

  const filteredJobs = initialJobs.filter((job) => {
    if (activeTab === "all") return true;
    if (activeTab === "services") return job.type === "Service";
    if (activeTab === "vehicles") return job.type === "Vehicle";
    if (activeTab === "work-orders") return job.type === "Work Order";
    return true;
  });

  const renderEmptyState = () => (
    <div className="py-12 text-center">
      <Briefcase className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
      <p className="text-sm text-muted-foreground">No active jobs found.</p>
    </div>
  );

  return (
    <Tabs defaultValue="all" onValueChange={setActiveTab} className="w-full">
      <div className="px-4 md:px-0 pt-2 pb-4 overflow-x-auto no-scrollbar">
        <TabsList className="h-auto p-1 bg-muted/50 w-full justify-start md:w-auto">
          <TabsTrigger value="all" className="min-h-[44px] px-6">All</TabsTrigger>
          <TabsTrigger value="services" className="min-h-[44px] px-6">Services</TabsTrigger>
          <TabsTrigger value="vehicles" className="min-h-[44px] px-6">Vehicles</TabsTrigger>
          <TabsTrigger value="work-orders" className="min-h-[44px] px-6">Work Orders</TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value={activeTab} className="mt-0 outline-none p-0">
        {filteredJobs.length === 0 ? renderEmptyState() : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                    <TableHead className="py-4 pl-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-28">ID / Ref</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-48">Client</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Details</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Type</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Status</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Received / Due</TableHead>
                    <TableHead className="py-4 pr-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredJobs.map((job) => (
                    <TableRow key={`${job.type}-${job.id}`} className="group hover:bg-muted/30 border-b border-border/50">
                      <TableCell className="pl-4 font-mono text-xs text-muted-foreground font-bold">
                        {job.id}
                      </TableCell>
                      <TableCell>
                        <p className="font-semibold text-foreground text-sm">{job.name}</p>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs text-muted-foreground line-clamp-2 max-w-[280px]">
                          {job.location && <span className="font-semibold block mb-0.5"><MapPin className="inline w-3 h-3 mr-1"/>{job.location}</span>}
                          {job.message}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                          job.type === "Vehicle" ? "border-accent/30 bg-accent/10 text-accent" :
                          job.type === "Work Order" ? "border-primary/30 bg-primary/10 text-primary" :
                          "border-info/30 bg-info/10 text-info"
                        }`}>
                          {job.type}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${statusBadgeClasses(job.status)}`}>
                          {statusLabel(job.status)}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {format(new Date(job.createdAt), "MMM d, h:mm a")}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <div className="flex justify-end items-center gap-2">
                          <Link href={job.detailLink} className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] gap-1.5 text-xs font-bold text-primary hover:underline">
                            {job.status === "IN_PROGRESS" ? "Resume" : "Open"}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <DropdownMenu>
                            <DropdownMenuTrigger className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:outline-none">
                              <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild className="min-h-[44px]">
                                <Link href={job.detailLink}>View Details</Link>
                              </DropdownMenuItem>
                              {job.status !== "IN_PROGRESS" && (
                                <DropdownMenuItem className="text-primary font-medium min-h-[44px]">Mark In Progress</DropdownMenuItem>
                              )}
                              <DropdownMenuItem className="text-success font-medium min-h-[44px]">Mark Completed</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-border md:hidden">
              {filteredJobs.map((job) => (
                <div key={`${job.type}-${job.id}`} className="block transition-colors hover:bg-muted/40 relative">
                  <Link href={job.detailLink} className="block p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                        job.type === "Vehicle" ? "border-accent/30 bg-accent/10 text-accent" :
                        job.type === "Work Order" ? "border-primary/30 bg-primary/10 text-primary" :
                        "border-info/30 bg-info/10 text-info"
                      }`}>
                        {job.type}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeClasses(job.status)}`}>
                        {statusLabel(job.status)}
                      </span>
                      <span className="ml-auto font-mono text-[10px] text-muted-foreground font-bold">{job.id}</span>
                    </div>
                    <p className="text-sm font-bold text-foreground">{job.name}</p>
                    {job.location && (
                      <p className="text-xs font-semibold text-foreground/80 mt-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {job.location}
                      </p>
                    )}
                    <p className="line-clamp-2 text-xs text-muted-foreground mt-1 leading-relaxed">{job.message}</p>
                    <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {format(new Date(job.createdAt), "MMM d, h:mm a")}
                    </div>
                  </Link>
                  <div className="absolute bottom-3 right-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-muted/50 border shadow-sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild className="min-h-[44px]">
                          <Link href={job.detailLink}>View Details</Link>
                        </DropdownMenuItem>
                        {job.status !== "IN_PROGRESS" && (
                          <DropdownMenuItem className="text-primary font-medium min-h-[44px]">Mark In Progress</DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-success font-medium min-h-[44px]">Mark Completed</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </TabsContent>
    </Tabs>
  );
}
