"use client";

import { useState, useCallback, useEffect } from "react";
import { UniversalRequestTable, UniversalRequestData } from "@/components/admin/UniversalRequestTable";
import { PageHeader } from "@/components/portal/PageHeader";
import { toast } from "sonner";
import { Search, RefreshCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function UniversalRequestsPage() {
  const [data, setData] = useState<UniversalRequestData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchRequests = useCallback(async (search: string, status: string, p: number) => {
    setIsLoading(true);
    try {
      const q = new URLSearchParams();
      if (search.trim()) q.append("search", search.trim());
      if (status !== "ALL") q.append("status", status);
      q.append("page", p.toString());
      q.append("limit", "25");

      const res = await fetch(`/api/universal-requests?${q.toString()}`);
      if (res.ok) {
        const payload = await res.json();
        setData(payload.data || []);
        setTotalCount(payload.total || 0);
      } else {
        toast.error("Failed to fetch requests.");
        setData([]);
      }
    } catch {
      toast.error("Network error.");
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRequests(searchTerm, statusFilter, page);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, statusFilter, page, fetchRequests]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/universal-requests/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Request deleted successfully.");
        fetchRequests(searchTerm, statusFilter, page);
      } else {
        toast.error("Failed to delete request.");
      }
    } catch {
      toast.error("Network error.");
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/universal-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success("Status updated.");
        fetchRequests(searchTerm, statusFilter, page);
      } else {
        toast.error("Failed to update status.");
      }
    } catch {
      toast.error("Network error.");
    }
  };

  const statuses = ["ALL", "NEW", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <PageHeader 
        title="Universal Requests" 
        subtitle="Manage unified form submissions across all subdomains and projects."
      />

      {/* Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input
              type="text"
              placeholder="Search by ref, email, name..."
              className="pl-10 h-10 rounded-xl"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => fetchRequests(searchTerm, statusFilter, page)}
            disabled={isLoading}
            className="rounded-xl"
            aria-label="Refresh list"
          >
            <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 md:pb-0">
          <div className="flex bg-muted/20 p-1 rounded-xl border border-border/50">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
                  statusFilter === s 
                    ? "bg-background text-foreground shadow-sm scale-100" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30 scale-95"
                }`}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      <UniversalRequestTable 
        data={data} 
        isLoading={isLoading} 
        onRefresh={() => fetchRequests(searchTerm, statusFilter, page)}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
      />
      
      {totalCount > 25 && (
        <p className="text-xs font-bold text-muted-foreground text-center opacity-60">
          Showing {data.length} of {totalCount} total requests.
        </p>
      )}
    </div>
  );
}
