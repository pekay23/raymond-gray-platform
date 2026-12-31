"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle, CheckCircle2, Search, Plus,
  LayoutGrid, Loader2, Box, DollarSign,
  Edit2, Trash2, X
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Pagination } from "@/components/portal/Pagination";
import { usePagination } from "@/hooks/usePagination";
import { ConfirmModal } from "@/components/ConfirmModal";

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  location: string | null;
  cost: number | null;
}

const emptyForm = {
  name: "",
  sku: "",
  category: "",
  quantity: 0,
  minQuantity: 5,
  unit: "pcs",
  location: "",
  cost: 0,
};

export default function InventoryVaultPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // CRUD state
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchItems = async () => {
    try {
      const res = await fetch("/api/admin/inventory");
      if (!res.ok) throw new Error("Bad response");
      const json = await res.json();
      setItems(json.data || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchItems();
  }, []);

  // --- ADD ---
  const openAddDialog = () => {
    setFormData(emptyForm);
    setShowAddDialog(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          sku: formData.sku || undefined,
          category: formData.category,
          quantity: Number(formData.quantity),
          minQuantity: Number(formData.minQuantity),
          unit: formData.unit || "pcs",
          location: formData.location || undefined,
          cost: Number(formData.cost) || 0,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create item");
      }
      toast.success("Item added to inventory");
      setShowAddDialog(false);
      setFormData(emptyForm);
      fetchItems();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create item");
    } finally {
      setSaving(false);
    }
  };

  // --- EDIT ---
  const openEditDialog = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      sku: item.sku,
      category: item.category,
      quantity: item.quantity,
      minQuantity: item.minQuantity,
      unit: item.unit,
      location: item.location || "",
      cost: item.cost ?? 0,
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingItem.id,
          name: formData.name,
          sku: formData.sku,
          category: formData.category,
          quantity: Number(formData.quantity),
          minQuantity: Number(formData.minQuantity),
          unit: formData.unit,
          location: formData.location || null,
          cost: Number(formData.cost) || 0,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update item");
      }
      toast.success("Item updated successfully");
      setEditingItem(null);
      setFormData(emptyForm);
      fetchItems();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update item");
    } finally {
      setSaving(false);
    }
  };

  // --- DELETE ---
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/admin/inventory?id=${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete item");
      toast.success("Item removed from inventory");
      fetchItems();
    } catch {
      toast.error("Failed to delete item");
    }
    setDeleteTarget(null);
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const { page, setPage, totalPages, paged, total, pageSize } = usePagination(filteredItems, 12);

  const lowStockCount = items.filter(i => i.quantity <= i.minQuantity).length;
  const totalValue = items.reduce((acc, item) => acc + ((item.quantity || 0) * (item.cost || 0)), 0);

  // Shared form fields used for both Add and Edit dialogs
  const renderFormFields = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div className="sm:col-span-2">
        <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Item Name *</Label>
        <Input
          required
          className="h-11 rounded-xl"
          placeholder="e.g. MERV 13 Filter"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
        />
      </div>
      <div>
        <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">SKU</Label>
        <Input
          className="h-11 rounded-xl font-mono"
          placeholder="Auto-generated if empty"
          value={formData.sku}
          onChange={e => setFormData({ ...formData, sku: e.target.value })}
        />
      </div>
      <div>
        <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Category *</Label>
        <Input
          required
          className="h-11 rounded-xl"
          placeholder="e.g. BMS, Safety"
          value={formData.category}
          onChange={e => setFormData({ ...formData, category: e.target.value })}
        />
      </div>
      <div>
        <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Quantity</Label>
        <Input
          type="number"
          min={0}
          className="h-11 rounded-xl"
          value={formData.quantity}
          onChange={e => setFormData({ ...formData, quantity: Number(e.target.value) })}
        />
      </div>
      <div>
        <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Min Quantity</Label>
        <Input
          type="number"
          min={0}
          className="h-11 rounded-xl"
          value={formData.minQuantity}
          onChange={e => setFormData({ ...formData, minQuantity: Number(e.target.value) })}
        />
      </div>
      <div>
        <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Unit</Label>
        <Input
          className="h-11 rounded-xl"
          placeholder="pcs, liters, kg..."
          value={formData.unit}
          onChange={e => setFormData({ ...formData, unit: e.target.value })}
        />
      </div>
      <div>
        <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Unit Cost (GHS)</Label>
        <Input
          type="number"
          min={0}
          step={0.01}
          className="h-11 rounded-xl"
          value={formData.cost}
          onChange={e => setFormData({ ...formData, cost: Number(e.target.value) })}
        />
      </div>
      <div className="sm:col-span-2">
        <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Location</Label>
        <Input
          className="h-11 rounded-xl"
          placeholder="e.g. Aisle 4 / Bin B"
          value={formData.location}
          onChange={e => setFormData({ ...formData, location: e.target.value })}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">

      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-border/40 pb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-sm">
            <Box className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[10px] font-black tracking-[0.2em] uppercase text-primary">Inventory</span>
            <h1 className="text-3xl font-black tracking-tighter text-foreground mt-0.5">Stock Items</h1>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
             <Input
               placeholder="Search SKU or item..."
               className="pl-10 h-11 rounded-xl font-bold text-sm"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
          </div>
          <Button
            onClick={openAddDialog}
            className="h-11 gap-2 px-6 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20"
          >
            <Plus className="w-4 h-4" /> Add Stock
          </Button>
        </div>
      </div>

      {/* Dashboard Core Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-card border border-border/60 rounded-2xl p-6 flex items-center gap-5">
           <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10">
              <Box className="w-6 h-6 text-primary" />
           </div>
           <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total Items</p>
              <p className="text-2xl font-black tracking-tight">{items.length}</p>
           </div>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-6 flex items-center gap-5">
           <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${lowStockCount > 0 ? 'bg-destructive/5 border-destructive/10' : 'bg-emerald-500/5 border-emerald-500/10'}`}>
              {lowStockCount > 0 ? <AlertTriangle className="w-6 h-6 text-destructive" /> : <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
           </div>
           <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Need Reorder</p>
              <p className={`text-2xl font-black tracking-tight ${lowStockCount > 0 ? 'text-destructive' : ''}`}>{lowStockCount} Items</p>
           </div>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-6 flex items-center gap-5">
           <div className="w-12 h-12 bg-muted/50 rounded-2xl flex items-center justify-center border border-border/50">
              <DollarSign className="w-6 h-6 text-foreground/60" />
           </div>
           <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Estimated Value</p>
              <p className="text-2xl font-black tracking-tight">GHS {totalValue.toLocaleString()}</p>
           </div>
        </div>
      </div>

      {/* Main Ledger Grid */}
      <div className="bg-card border border-border/50 rounded-3xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-24 text-center">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-40 mb-4" />
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Loading inventory...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-24 text-center flex flex-col items-center">
            <LayoutGrid className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <p className="font-bold text-lg text-foreground">No items found.</p>
            <p className="text-sm text-muted-foreground">Adjust your search or add a new stock item.</p>
          </div>
        ) : (
          <>
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent bg-muted/20 border-b border-border/40">
                  <TableHead className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">SKU / Item</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Category</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Current Quantity</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Location</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border/30">
                {paged.map((item) => {
                  const isLow = item.quantity <= item.minQuantity;

                  return (
                    <TableRow key={item.id} className="hover:bg-muted/20 group transition-colors border-border/20 last:border-0">
                      <TableCell className="px-6 py-4">
                        <div>
                           <p className="font-extrabold text-foreground tracking-tight group-hover:text-primary transition-colors">
                             {item.name}
                           </p>
                           <p className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
                             {item.sku}
                           </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-6">
                         <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg border border-muted bg-muted/50 text-[9px] font-black uppercase tracking-widest">
                           {item.category}
                         </span>
                      </TableCell>
                      <TableCell className="px-6">
                         <div className="flex items-center gap-3">
                            <span className={`text-lg font-black tracking-tighter ${isLow ? 'text-destructive' : 'text-foreground'}`}>
                              {item.quantity} <span className="text-[10px] font-bold uppercase opacity-60 text-muted-foreground">{item.unit}</span>
                            </span>
                            {isLow && (
                              <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 text-[9px] font-black uppercase shadow-sm py-0 h-5">
                                REORDER
                              </Badge>
                            )}
                         </div>
                      </TableCell>
                      <TableCell className="px-6 text-sm font-bold text-muted-foreground/80 tracking-tight">
                         {item.location || "UNASSIGNED"}
                      </TableCell>
                      <TableCell className="px-6 text-right">
                         <div className="flex justify-end gap-1">
                           <Button
                             variant="ghost"
                             size="icon"
                             className="w-8 h-8 rounded-lg opacity-50 group-hover:opacity-100 transition-opacity hover:text-primary hover:bg-primary/10"
                             onClick={() => openEditDialog(item)}
                             aria-label={`Edit ${item.name}`}
                           >
                              <Edit2 className="w-4 h-4" />
                           </Button>
                           <Button
                             variant="ghost"
                             size="icon"
                             className="w-8 h-8 rounded-lg opacity-50 group-hover:opacity-100 transition-opacity hover:text-destructive hover:bg-destructive/10"
                             onClick={() => setDeleteTarget(item)}
                             aria-label={`Delete ${item.name}`}
                           >
                              <Trash2 className="w-4 h-4" />
                           </Button>
                         </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile card list */}
          <div className="space-y-3 p-4 md:hidden">
            {paged.map((item) => {
              const isLow = item.quantity <= item.minQuantity;
              return (
                <div key={item.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-extrabold text-foreground">{item.name}</p>
                      <p className="truncate font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{item.sku}</p>
                    </div>
                    <span className="shrink-0 inline-flex items-center rounded-lg border border-muted bg-muted/50 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest">{item.category}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-lg font-black tracking-tighter ${isLow ? "text-destructive" : "text-foreground"}`}>
                        {item.quantity} <span className="text-[10px] font-bold uppercase text-muted-foreground opacity-60">{item.unit}</span>
                      </span>
                      {isLow && (
                        <Badge variant="outline" className="h-5 border-destructive/20 bg-destructive/10 py-0 text-[9px] font-black uppercase text-destructive">REORDER</Badge>
                      )}
                    </div>
                    <span className="text-xs font-bold text-muted-foreground">{item.location || "UNASSIGNED"}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-2">
                    <Button variant="outline" size="sm" className="rounded-lg gap-1.5" onClick={() => openEditDialog(item)} aria-label={`Edit ${item.name}`}><Edit2 className="h-3.5 w-3.5" /> Edit</Button>
                    <Button variant="ghost" size="sm" className="rounded-lg text-destructive hover:bg-destructive/10" onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.name}`}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-4">
            <Pagination page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={setPage} />
          </div>
          </>
        )}

        <div className="border-t border-border/40 bg-muted/10 px-6 py-4 flex items-center justify-between">
           <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"/> Up to date
           </p>
           <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              {filteredItems.length} Items Displayed
           </p>
        </div>
      </div>

      {/* ADD ITEM DIALOG */}
      <Dialog open={showAddDialog} onOpenChange={(open) => { if (!open) setShowAddDialog(false); }}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-lg p-0 gap-0 rounded-2xl" showCloseButton={false}>
          <DialogHeader className="p-8 pb-0">
            <div className="flex justify-between items-center">
              <div>
                <DialogTitle className="text-xl font-extrabold text-foreground">Add Inventory Item</DialogTitle>
                <p className="text-sm text-muted-foreground mt-1 font-medium">Add a new stock item.</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowAddDialog(false)}
                className="rounded-xl"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </DialogHeader>
          <form onSubmit={handleCreate} className="p-8 space-y-6">
            {renderFormFields()}
            <DialogFooter className="mx-0 mb-0 rounded-none border-none bg-transparent p-0 pt-4 flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddDialog(false)}
                className="flex-1 h-11 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="flex-2 h-11 rounded-xl shadow-lg shadow-primary/20"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                Add Item
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT ITEM DIALOG */}
      <Dialog open={!!editingItem} onOpenChange={(open) => { if (!open) setEditingItem(null); }}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-lg p-0 gap-0 rounded-2xl" showCloseButton={false}>
          <DialogHeader className="p-8 pb-0">
            <div className="flex justify-between items-center">
              <div>
                <DialogTitle className="text-xl font-extrabold text-foreground">Edit Inventory Item</DialogTitle>
                <p className="text-sm text-muted-foreground mt-1 font-medium">Modify stock details for {editingItem?.name}.</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setEditingItem(null)}
                className="rounded-xl"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="p-8 space-y-6">
            {renderFormFields()}
            <DialogFooter className="mx-0 mb-0 rounded-none border-none bg-transparent p-0 pt-4 flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingItem(null)}
                className="flex-1 h-11 rounded-xl"
              >
                Discard
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="flex-2 h-11 rounded-xl shadow-lg shadow-primary/20"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Edit2 className="w-4 h-4 mr-2" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRM MODAL */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Remove Inventory Item"
        message={`This will permanently delete "${deleteTarget?.name}" (${deleteTarget?.sku}) from inventory. This action cannot be undone.`}
        variant="danger"
        confirmText="Delete Item"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

    </div>
  );
}
