"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Search, Loader2, RefreshCcw, Eye, ClipboardList, Filter, Building, Car } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { statusBadgeClasses } from "@/lib/status-colors";

interface LedgerItem {
  id: string;
  rawId: string;
  type: "Facility Inquiry" | "Vehicle Service";
  name: string;
  email: string;
  summary: string;
  status: string;
  createdAt: string;
  technician: string;
  link: string;
}

export default function MasterLedgerPage() {
  const [ledger, setLedger] = useState<LedgerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");

  const fetchLedger = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/unified-ledger");
      if (res.ok) {
        const data = await res.json();
        setLedger(data);
      }
    } catch {
      // silences networking issues
    }
    setIsLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchLedger();
  }, []);

  const filteredLedger = ledger.filter((item) => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesFilter = filterType === "ALL" || item.type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Support Requests</h1>
          <p className="text-muted-foreground font-medium mt-1">All facility and vehicle requests in one place.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Filter dropdown */}
          <div className="relative">
            <select 
              className="h-10 pl-4 pr-8 rounded-xl border border-border bg-background text-sm font-bold text-foreground appearance-none cursor-pointer outline-none focus:ring-2 focus:ring-primary/20"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="ALL">All Service Types</option>
              <option value="Facility Inquiry">Facilities</option>
              <option value="Vehicle Service">Vehicles</option>
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          </div>

          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input
              type="text"
              placeholder="Search by keyword or ID..."
              className="pl-10 h-10 rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <Button
            variant="outline"
            size="icon"
            onClick={fetchLedger}
            disabled={isLoading}
            className="rounded-xl"
            aria-label="Refresh"
          >
            <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading requests...</p>
        </div>
      ) : filteredLedger.length === 0 ? (
        <Card className="rounded-3xl p-20 text-center">
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ClipboardList className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No Records Found</h3>
          <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">Adjust filters or search criteria.</p>
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden shadow-sm border-border/60">
          <div className="hidden overflow-x-auto md:block">
            <Table className="min-w-[1000px]">
              <TableHeader>
                <TableRow className="border-b border-border/50 bg-muted/30 hover:bg-muted/30">
                  <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">ID & Date</TableHead>
                  <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Requestor</TableHead>
                  <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Category</TableHead>
                  <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Summary</TableHead>
                  <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Status</TableHead>
                  <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest text-right">Review</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLedger.map((item) => (
                  <TableRow key={item.id} className="group hover:bg-muted/30 transition-colors">
                    <TableCell className="p-5">
                      <div className="flex flex-col">
                        <span className="text-sm font-extrabold text-foreground tracking-tight">{item.id}</span>
                        <span className="text-[10px] font-medium text-muted-foreground/60 tabular-nums">
                          {format(new Date(item.createdAt), 'MMM d, yyyy')}
                        </span>
                      </div>
                    </TableCell>
                    
                    <TableCell className="p-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-foreground text-sm leading-tight">{item.name}</span>
                        <span className="text-[11px] font-medium text-muted-foreground opacity-70">{item.email}</span>
                      </div>
                    </TableCell>

                    <TableCell className="p-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border uppercase tracking-wide ${
                        item.type === "Vehicle Service" 
                          ? "bg-accent/10 text-accent border-accent/20"
                          : "bg-primary/10 text-primary border-primary/20"
                      }`}>
                        {item.type === "Vehicle Service" ? <Car className="w-3 h-3" /> : <Building className="w-3 h-3" />}
                        {item.type}
                      </span>
                    </TableCell>

                    <TableCell className="p-5">
                      <div className="text-sm text-muted-foreground font-medium italic line-clamp-1 max-w-xs group-hover:text-foreground transition-colors">
                        &quot;{item.summary}&quot;
                      </div>
                      <div className="text-[10px] font-bold text-primary/60 mt-0.5">Tech: {item.technician}</div>
                    </TableCell>

                    <TableCell className="p-5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border tracking-wider ${statusBadgeClasses(item.status)}`}>
                        {item.status}
                      </span>
                    </TableCell>

                    <TableCell className="p-5">
                      <div className="flex justify-end">
                        <Button variant="ghost" size="icon" asChild className="rounded-xl hover:bg-primary/10 hover:text-primary transition-all group-hover:translate-x-[-4px]">
                          <Link href={item.link} aria-label="View Record Details">
                            <Eye className="w-4 h-4" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile card list */}
          <div className="divide-y divide-border/60 md:hidden">
            {filteredLedger.map((item) => (
              <Link key={item.id} href={item.link} className="block p-4 hover:bg-muted/30">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">{item.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{item.email}</p>
                  </div>
                  <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border tracking-wider ${statusBadgeClasses(item.status)}`}>
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs italic text-muted-foreground">&quot;{item.summary}&quot;</p>
                <div className="mt-2 flex items-center justify-between gap-2 text-[10px]">
                  <span className="font-bold text-foreground/70">{item.id}</span>
                  <span className="tabular-nums text-muted-foreground">{format(new Date(item.createdAt), 'MMM d, yyyy')}</span>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
      
      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 py-6">
        Request Log
      </p>
    </div>
  );
}
