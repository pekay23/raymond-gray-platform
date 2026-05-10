"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Search, Loader2, RefreshCcw, Trash2, Eye, MessageSquare } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

interface Inquiry {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  status?: string | null;
  message: string;
  createdAt: string;
}

interface PaginatedInquiriesResponse {
  data: Inquiry[];
  total: number;
  page: number;
  limit: number;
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
          const payload = (await res.json()) as PaginatedInquiriesResponse | Inquiry[];
          setInquiries(Array.isArray(payload) ? payload : payload.data);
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
        const payload = (await res.json()) as PaginatedInquiriesResponse | Inquiry[];
        setInquiries(Array.isArray(payload) ? payload : payload.data);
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
        toast.success("Enquiry deleted");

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
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Enquiries</h1>
          <p className="text-muted-foreground font-medium mt-1">View and manage customer messages.</p>
        </div>


        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input
              type="text"
              placeholder="Search by name or email..."
              className="pl-10 h-10 rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={fetchInquiriesManually}
            disabled={isLoading}
            className="rounded-xl"
            aria-label="Refresh list"
          >
            <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>

        </div>
      </div>

      {isLoading ? (
        <div className="p-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading messages...</p>
        </div>

      ) : filteredInquiries.length === 0 ? (
        <Card className="rounded-3xl p-20 text-center">
          <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MessageSquare className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No Enquiries Found</h3>
          <p className="text-muted-foreground mt-2 font-medium max-w-xs mx-auto">There are no messages yet or none match your search.</p>
        </Card>

      ) : (
        <Card className="p-0 overflow-hidden">
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Date</TableHead>
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Client</TableHead>
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Message</TableHead>
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInquiries.map((inq) => (
                <TableRow key={inq.id} className="group hover:bg-muted/30">
                  <TableCell className="p-5 text-xs font-bold text-muted-foreground tabular-nums opacity-60">
                    {format(new Date(inq.createdAt), 'MMM d, yyyy • HH:mm')}
                  </TableCell>
                  <TableCell className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20 group-hover:scale-105 transition-transform">
                        {inq.name ? inq.name[0].toUpperCase() : "U"}
                      </div>
                      <div>
                        <div className="font-bold text-foreground text-sm tracking-tight">{inq.name}</div>
                        <div className="text-[11px] font-medium text-muted-foreground opacity-70 break-all">{inq.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="p-5">
                    <div className="text-sm text-muted-foreground font-medium italic line-clamp-2 max-w-xl opacity-80 group-hover:opacity-100 transition-opacity">
                      &quot;{inq.message}&quot;
                    </div>
                  </TableCell>
                  <TableCell className="p-5">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild className="rounded-xl hover:text-primary hover:bg-primary/10">
                        <Link href={`/admin/inquiries/${inq.id}`} aria-label={`View enquiry from ${inq.name}`}>
                          <Eye className="w-4 h-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(inq.id)}
                        className="rounded-xl hover:text-destructive hover:bg-destructive/10"
                        aria-label={`Delete enquiry from ${inq.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Delete Message"
        message="This will delete the message forever. You cannot undo this."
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
