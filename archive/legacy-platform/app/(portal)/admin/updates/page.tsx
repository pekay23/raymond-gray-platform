"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { 
  Bell, 
  Plus, 
  Search, 
  Loader2, 
  Trash2, 
  RefreshCcw, 
  Eye, 
  EyeOff, 
  Calendar,
  Tag,
  AlignLeft,
  LayoutGrid
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface NewsUpdate {
  id: string;
  title: string;
  date: string;
  kind: string;
  excerpt: string;
  published: boolean;
  createdAt: string;
}

export default function AdminUpdatesPage() {
  const [updates, setUpdates] = useState<NewsUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    date: format(new Date(), "dd.MM.yyyy"),
    kind: "Announcement",
    excerpt: ""
  });

  const fetchUpdates = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const res = await fetch("/api/admin/news-updates");
      if (res.ok) {
        const data = await res.json();
        setUpdates(data);
      }
    } catch (e) {
      console.error("Failed to load updates:", e);
    }
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUpdates(false);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/news-updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        setIsCreateOpen(false);
        setFormData({
          title: "",
          date: format(new Date(), "dd.MM.yyyy"),
          kind: "Announcement",
          excerpt: ""
        });
        fetchUpdates(true);
      }
    } catch (e) {
      console.error("Failed to create update:", e);
    }
    setSubmitting(false);
  };

  const togglePublish = async (id: string, current: boolean) => {
    try {
      await fetch(`/api/admin/news-updates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !current })
      });
      setUpdates(updates.map(u => u.id === id ? { ...u, published: !current } : u));
    } catch (e) {
      console.error("Failed to update publish status:", e);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!confirm("Delete this update? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/admin/news-updates/${id}`, { method: "DELETE" });
      if (res.ok) {
        setUpdates(updates.filter(u => u.id !== id));
      }
    } catch (e) {
      console.error("Failed to delete update:", e);
    }
  };

  const filtered = updates.filter(u => 
    u.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.kind.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* MAIN HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-3">
            <Bell className="w-7 h-7 text-rg-accent" />
            Public Updates
          </h1>
          <p className="text-muted-foreground font-medium mt-1">Manage public announcements and website updates.</p>
        </div>

        <div className="flex items-center gap-3">
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl font-bold shadow-xl hover:shadow-primary/10 transition-all gap-2">
                <Plus className="w-4 h-4" /> New Update
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl sm:max-w-[600px] border-2 border-border">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                  <LayoutGrid className="w-5 h-5 text-primary" />
                  New Public Update
                </DialogTitle>
                <DialogDescription className="font-medium text-muted-foreground">
                  Add a title, date, category, and short summary for the website.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="font-bold text-foreground flex items-center gap-2"><Bell className="w-3 h-3 opacity-50"/> Announcement Title</Label>
                    <Input 
                      id="title" 
                      required 
                      placeholder="e.g. New maintenance service launched" 
                      value={formData.title} 
                      onChange={e => setFormData({...formData, title: e.target.value})}
                      className="rounded-xl bg-muted/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="kind" className="font-bold text-foreground flex items-center gap-2"><Tag className="w-3 h-3 opacity-50"/> Category</Label>
                    <Input 
                      id="kind" 
                      required 
                      placeholder="e.g. Project, News, Announcement" 
                      value={formData.kind} 
                      onChange={e => setFormData({...formData, kind: e.target.value})}
                      className="rounded-xl bg-muted/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date" className="font-bold text-foreground flex items-center gap-2"><Calendar className="w-3 h-3 opacity-50"/> Display Date</Label>
                    <Input 
                      id="date" 
                      required 
                      placeholder="DD.MM.YYYY" 
                      value={formData.date} 
                      onChange={e => setFormData({...formData, date: e.target.value})}
                      className="rounded-xl bg-muted/30 font-mono"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="excerpt" className="font-bold text-foreground flex items-center gap-2"><AlignLeft className="w-3 h-3 opacity-50"/> Summary</Label>
                  <Textarea 
                    id="excerpt" 
                    required 
                    placeholder="Brief summary..." 
                    rows={4}
                    value={formData.excerpt} 
                    onChange={e => setFormData({...formData, excerpt: e.target.value})}
                    className="rounded-xl bg-muted/30 resize-none"
                  />
                </div>

                <DialogFooter className="pt-4">
                  <Button type="submit" disabled={submitting} className="w-full md:w-auto rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 sm:px-10 sm:py-6 text-base sm:text-lg shadow-lg">
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Publish update"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* SECONDARY ACTIONS */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-muted/30 p-3 rounded-2xl border border-border/50">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
          <Input 
            placeholder="Search updates..."
            className="pl-10 h-11 bg-background border-0 shadow-xs rounded-xl ring-offset-background"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        
        <Button variant="outline" size="icon" onClick={() => fetchUpdates(true)} className="rounded-xl h-11 w-11" aria-label="Refresh updates">
          <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* MAIN CONTENT GRID / LIST */}
      {loading ? (
        <div className="h-96 flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 relative flex items-center justify-center">
             <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading updates...</p>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-20 text-center rounded-3xl border-dashed border-2 flex flex-col items-center justify-center">
          <div className="bg-muted w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
            <Bell className="w-8 h-8 text-muted-foreground opacity-30" />
          </div>
          <h3 className="text-xl font-bold">No updates found</h3>
          <p className="text-muted-foreground mt-1 max-w-xs">Create a new update above.</p>
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden rounded-2xl shadow-sm border-border/60">
          <div className="hidden overflow-x-auto md:block">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30 border-b border-border/50">
                <TableHead className="p-3 sm:p-5 font-bold text-[11px] uppercase tracking-wider w-[140px]">Date</TableHead>
                <TableHead className="p-3 sm:p-5 font-bold text-[11px] uppercase tracking-wider w-[150px]">Category</TableHead>
                <TableHead className="p-3 sm:p-5 font-bold text-[11px] uppercase tracking-wider">Title</TableHead>
                <TableHead className="p-3 sm:p-5 font-bold text-[11px] uppercase tracking-wider text-center w-[100px]">State</TableHead>
                <TableHead className="p-3 sm:p-5 font-bold text-[11px] uppercase tracking-wider text-right w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id} className="group border-b border-border/30 hover:bg-muted/20 transition-all">
                  <TableCell className="p-3 sm:p-5 font-mono text-xs font-bold text-muted-foreground tracking-tight">
                    {item.date}
                  </TableCell>
                  <TableCell className="p-3 sm:p-5">
                    <span className="inline-flex px-2 py-1 bg-rg-accent/10 text-rg-accent font-bold text-[10px] uppercase tracking-wider rounded-md border border-rg-accent/20">
                      {item.kind}
                    </span>
                  </TableCell>
                  <TableCell className="p-3 sm:p-5">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-base text-foreground leading-tight group-hover:text-primary transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-xs font-medium text-muted-foreground line-clamp-2 max-w-2xl leading-relaxed">
                        {item.excerpt}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="p-3 sm:p-5 text-center">
                    <button 
                      onClick={() => togglePublish(item.id, item.published)}
                      className={`p-2 rounded-xl border transition-all shadow-sm hover:scale-110 active:scale-95 ${
                        item.published
                          ? "bg-success/10 border-success/30 text-success"
                          : "bg-warning/10 border-warning/30 text-warning"
                      }`}
                      title={item.published ? "Online" : "Draft"}
                    >
                      {item.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </TableCell>
                  <TableCell className="p-3 sm:p-5">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        aria-label="Delete update"
                        onClick={() => deleteEntry(item.id)}
                        className="h-9 w-9 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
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
            {filtered.map((item) => (
              <div key={item.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="truncate font-bold text-foreground">{item.title}</h4>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{item.excerpt}</p>
                  </div>
                  <button
                    onClick={() => togglePublish(item.id, item.published)}
                    className={`shrink-0 rounded-xl border p-2 transition-all active:scale-95 ${
                      item.published
                        ? "bg-success/10 border-success/30 text-success"
                        : "bg-warning/10 border-warning/30 text-warning"
                    }`}
                    aria-label={item.published ? "Set to draft" : "Publish"}
                    title={item.published ? "Online" : "Draft"}
                  >
                    {item.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="inline-flex rounded-md border border-rg-accent/20 bg-rg-accent/10 px-2 py-0.5 font-bold uppercase tracking-wider text-rg-accent">{item.kind}</span>
                    <span className="font-mono font-bold text-muted-foreground">{item.date}</span>
                  </div>
                  <Button variant="ghost" size="sm" aria-label="Delete update" onClick={() => deleteEntry(item.id)} className="rounded-xl text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
      
      <div className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 py-4">
        Public update log
      </div>
    </div>
  );
}
