"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Search, Loader2, RefreshCcw, Trash2, Eye, MessageSquare } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ConfirmModal";

interface Inquiry {
  id: number;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  useEffect(() => {
    const fetchInitialInquiries = async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/admin/inquiries");
        if (res.ok) {
          const data = await res.json();
          setInquiries(Array.isArray(data) ? data : []);
        } else {
          setInquiries([]);
        }
      } catch {
        // silently handle fetch errors
      }
      setIsLoading(false);
    };

    fetchInitialInquiries();
  }, []);

  const fetchInquiriesManually = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/inquiries");
      if (res.ok) {
        const data = await res.json();
        setInquiries(Array.isArray(data) ? data : []);
      }
    } catch {
      // silently handle
    }
    setIsLoading(false);
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Inquiry deleted");
        fetchInquiriesManually();
      } else {
        toast.error("Failed to delete");
      }
    } catch {
      toast.error("Network error");
    }
    setDeleteTarget(null);
  };

  const filteredInquiries = inquiries.filter((inq) =>
    inq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inq.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inq.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Inquiries</h1>
          <p className="text-muted-foreground font-medium mt-1">View and manage client inquiries.</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <input
              type="text"
              placeholder="Filter by name, email or content..."
              className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={fetchInquiriesManually}
            className={`p-2.5 bg-card border border-border rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-all shadow-sm
              ${isLoading ? 'opacity-50 pointer-events-none' : ''}
            `}
            aria-label="Refresh inquiries list"
          >
            <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading inquiries...</p>
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="bg-card rounded-3xl border border-border/50 p-20 text-center shadow-sm">
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MessageSquare className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No Inquiries</h3>
          <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">Either the database is empty or no records match your search.</p>
        </div>
      ) : (
        <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="w-full overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-border/50 bg-muted/20">
                  <th className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Date</th>
                  <th className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Client</th>
                  <th className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Message</th>
                  <th className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {filteredInquiries.map((inq) => (
                  <tr key={inq.id} className="group hover:bg-muted/30 transition-colors">
                    <td className="p-5 text-xs font-bold text-muted-foreground tabular-nums opacity-60">
                      {format(new Date(inq.createdAt), 'MMM d, yyyy • HH:mm')}
                    </td>
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20 group-hover:scale-105 transition-transform">
                          {inq.name ? inq.name[0].toUpperCase() : "U"}
                        </div>
                        <div>
                          <div className="font-bold text-foreground text-sm tracking-tight">{inq.name}</div>
                          <div className="text-[11px] font-medium text-muted-foreground opacity-70 break-all">{inq.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-5">
                      <div className="text-sm text-muted-foreground font-medium italic line-clamp-2 max-w-xl opacity-80 group-hover:opacity-100 transition-opacity">
                        &quot;{inq.message}&quot;
                      </div>
                    </td>
                    <td className="p-5">
                      <div className="flex justify-end gap-2">
                        <Link 
                          href={`/admin/inquiries/${inq.id}`} 
                          className="p-2.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all" 
                          aria-label={`View inquiry from ${inq.name}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button 
                          onClick={() => setDeleteTarget(inq.id)} 
                          className="p-2.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all" 
                          aria-label={`Delete inquiry from ${inq.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Delete Inquiry"
        message="This will permanently delete the inquiry. This operation is irreversible."
        variant="danger"
        confirmText="Confirm Delete"
        onConfirm={() => deleteTarget !== null && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
      
      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 pb-10">
        Raymond Gray Inquiries
      </p>
    </div>
  );
}
