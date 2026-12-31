"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Loader2, RefreshCcw, Calendar, Building, CheckCircle, Clock, AlertTriangle, Plus, Trash2, Edit2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Pagination } from "@/components/portal/Pagination";
import { ListLoadingBar } from "@/components/portal/ListLoadingBar";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface PmItem {
  id: string;
  ref: string;
  type: string;
  status: string;
  dueDate: string;
  assignedTo: string | null;
  notes: string | null;
  companyId?: string | null;
  facilityId?: string | null;
  equipmentId?: string | null;
  equipment?: { id: string, name: string } | null;
  facility?: { id: string, name: string } | null;
}

interface CompanyOpt { id: string; name: string }
interface FacilityOpt { id: string; name: string; companyId: string | null }
interface EquipmentOpt { id: string; name: string; companyId: string | null; facilityId: string | null }
interface TechnicianOpt { id: string; name: string }

const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const EMPTY_FORM = {
  type: "",
  dueDate: "",
  assignedTo: "",
  notes: "",
  status: "SCHEDULED",
  companyId: "",
  facilityId: "",
  equipmentId: "",
};

export default function AdminPmSchedulePage() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  const [stats, setStats] = useState({ total: 0, scheduled: 0, overdue: 0, done: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPm, setSelectedPm] = useState<PmItem | null>(null);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [isSaving, setIsSaving] = useState(false);

  // DB-backed selector data for the modal
  const [companies, setCompanies] = useState<CompanyOpt[]>([]);
  const [facilities, setFacilities] = useState<FacilityOpt[]>([]);
  const [equipment, setEquipment] = useState<EquipmentOpt[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianOpt[]>([]);

  useEffect(() => {
    fetchStats();
    fetchSelectors();
  }, []);

  function fetchStats() {
    fetch("/api/admin/pm-schedule/stats")
      .then(r => r.json())
      .then(data => setStats(data))
      .catch(console.error);
  }

  function fetchSelectors() {
    fetch("/api/admin/companies")
      .then(r => r.json())
      .then(d => setCompanies(Array.isArray(d) ? d : d.data ?? []))
      .catch(console.error);
    fetch("/api/admin/facilities")
      .then(r => r.json())
      .then(d => setFacilities(Array.isArray(d) ? d : d.data ?? []))
      .catch(console.error);
    fetch("/api/admin/equipment")
      .then(r => r.json())
      .then(d => setEquipment(Array.isArray(d) ? d : d.data ?? []))
      .catch(console.error);
    fetch("/api/admin/users?role=TECHNICIAN&page=1&limit=100")
      .then(r => r.json())
      .then(d => setTechnicians((d.data ?? d.users ?? []) as TechnicianOpt[]))
      .catch(console.error);
  }

  // Cascading filters: Company → Facility → Equipment
  const filteredFacilities = formData.companyId
    ? facilities.filter(f => f.companyId === formData.companyId)
    : facilities;
  const filteredEquipment = equipment.filter(e =>
    (!formData.companyId || e.companyId === formData.companyId) &&
    (!formData.facilityId || e.facilityId === formData.facilityId)
  );

  const { data: pmList, total, totalPages, loading: isLoading, refetch } = usePaginatedList<PmItem>(
    "/api/admin/pm-schedule",
    { page, limit: PAGE_SIZE, status: statusFilter === "ALL" ? undefined : statusFilter }
  );

  const handleRefresh = () => {
    refetch();
    fetchStats();
  };

  const openCreateModal = () => {
    setSelectedPm(null);
    setFormData({ ...EMPTY_FORM, dueDate: format(new Date(), "yyyy-MM-dd") });
    setIsModalOpen(true);
  };

  const openEditModal = (pm: PmItem) => {
    setSelectedPm(pm);
    setFormData({
      type: pm.type,
      dueDate: format(new Date(pm.dueDate), "yyyy-MM-dd"),
      assignedTo: pm.assignedTo || "",
      notes: pm.notes || "",
      status: pm.status,
      companyId: pm.companyId || "",
      facilityId: pm.facilityId || "",
      equipmentId: pm.equipmentId || "",
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const url = selectedPm ? `/api/admin/pm-schedule/${selectedPm.id}` : "/api/admin/pm-schedule";
      const method = selectedPm ? "PATCH" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsModalOpen(false);
        handleRefresh();
      } else {
        console.error("Failed to save PM");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this PM task?")) return;
    try {
      await fetch(`/api/admin/pm-schedule/${id}`, { method: "DELETE" });
      handleRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">PM Schedule</h1>
          <p className="text-muted-foreground font-medium mt-1">Preventive maintenance tracking across all facilities.</p>
        </div>

        <div className="flex gap-3">
          <Button onClick={openCreateModal} className="rounded-xl font-semibold shadow-sm">
            <Plus className="w-4 h-4 mr-2" /> New PM Task
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={isLoading}
            className="rounded-xl"
          >
            <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5 flex items-center gap-4 bg-background border-border/50 shadow-sm rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 bg-background border-border/50 shadow-sm rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center">
            <Clock className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Scheduled</p>
            <p className="text-2xl font-bold">{stats.scheduled}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 bg-background border-border/50 shadow-sm rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Overdue</p>
            <p className="text-2xl font-bold">{stats.overdue}</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 bg-background border-border/50 shadow-sm rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Done</p>
            <p className="text-2xl font-bold">{stats.done}</p>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex gap-2 p-1.5 bg-muted/40 rounded-2xl overflow-x-auto md:flex-wrap md:overflow-visible no-scrollbar w-fit">
          {[
            { value: "ALL", label: "All PMs" },
            { value: "SCHEDULED", label: "Scheduled" },
            { value: "IN_PROGRESS", label: "In Progress" },
            { value: "DONE", label: "Done" },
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

        {isLoading && pmList.length === 0 ? (
          <div className="p-24 text-center">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50 mb-4" />
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading schedule...</p>
          </div>
        ) : (
          <Card className="relative p-0 overflow-hidden shadow-sm border-border/60 rounded-2xl">
            <ListLoadingBar active={isLoading} />
            
            {pmList.length === 0 ? (
              <div className="p-16 text-center">
                <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Calendar className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">No maintenance scheduled</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  There are no PM tasks matching your current filter.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-muted/30">
                      <TableRow>
                        <TableHead className="font-semibold w-[120px]">Reference</TableHead>
                        <TableHead className="font-semibold">Type</TableHead>
                        <TableHead className="font-semibold">Asset / Facility</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold text-right">Due Date</TableHead>
                        <TableHead className="font-semibold text-right w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pmList.map((pm) => (
                        <TableRow key={pm.id} className="hover:bg-muted/30">
                          <TableCell className="font-medium text-foreground">{pm.ref}</TableCell>
                          <TableCell>
                            <div className="font-medium text-foreground">{pm.type}</div>
                            {pm.assignedTo && <div className="text-xs text-muted-foreground mt-0.5">Assigned to: {pm.assignedTo}</div>}
                          </TableCell>
                          <TableCell>
                            {pm.equipment ? (
                              <div className="font-medium">{pm.equipment.name}</div>
                            ) : pm.facility ? (
                              <div className="flex items-center gap-1.5 text-muted-foreground">
                                <Building className="w-3.5 h-3.5" />
                                {pm.facility.name}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell>
                             <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                               pm.status === 'OVERDUE' ? 'bg-destructive/10 text-destructive' :
                               pm.status === 'DONE' ? 'bg-green-500/10 text-green-500' :
                               'bg-secondary text-secondary-foreground'
                             }`}>
                              {pm.status.replace("_", " ")}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {format(new Date(pm.dueDate), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openEditModal(pm)} className="h-8 w-8">
                                <Edit2 className="w-4 h-4 text-muted-foreground" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDelete(pm.id)} className="h-8 w-8 hover:text-destructive">
                                <Trash2 className="w-4 h-4 text-muted-foreground" />
                              </Button>
                            </div>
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

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>{selectedPm ? "Edit PM Task" : "Create PM Task"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto px-0.5">
            <div className="space-y-2">
              <label className="text-sm font-medium">Task Type</label>
              <Input
                placeholder="e.g. Monthly Service"
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value })}
              />
            </div>

            {/* Cascading: Company → Facility → Equipment */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Company</label>
              <select
                className={selectClass}
                value={formData.companyId}
                onChange={e => setFormData({ ...formData, companyId: e.target.value, facilityId: "", equipmentId: "" })}
              >
                <option value="">— None —</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Facility</label>
              <select
                className={selectClass}
                value={formData.facilityId}
                onChange={e => setFormData({ ...formData, facilityId: e.target.value, equipmentId: "" })}
              >
                <option value="">— None —</option>
                {filteredFacilities.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Equipment / Asset</label>
              <select
                className={selectClass}
                value={formData.equipmentId}
                onChange={e => setFormData({ ...formData, equipmentId: e.target.value })}
              >
                <option value="">— None —</option>
                {filteredEquipment.map(eq => (
                  <option key={eq.id} value={eq.id}>{eq.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Due Date</label>
              <Input
                type="date"
                value={formData.dueDate}
                onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Assigned To</label>
              <select
                className={selectClass}
                value={formData.assignedTo}
                onChange={e => setFormData({ ...formData, assignedTo: e.target.value })}
              >
                <option value="">— Unassigned —</option>
                {technicians.map(t => (
                  <option key={t.id} value={t.name}>{t.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select
                className={selectClass}
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="SCHEDULED">Scheduled</option>
                <option value="DUE_SOON">Due Soon</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
                <option value="OVERDUE">Overdue</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Notes</label>
              <Input
                placeholder="Additional instructions..."
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving || !formData.type || !formData.dueDate}>
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {selectedPm ? "Save Changes" : "Create Task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
