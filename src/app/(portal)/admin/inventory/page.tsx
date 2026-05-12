"use client";

import { useEffect, useState } from "react";
import { 
  Package, AlertTriangle, CheckCircle2, Search, Plus, 
  Grid, Loader2, Filter, TrendingUp, Box, DollarSign, MoreHorizontal
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell 
} from "@/components/ui/table";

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

export default function InventoryVaultPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/inventory");
        if (!res.ok) throw new Error("Bad response");
        const json = await res.json();
        setItems(json.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockCount = items.filter(i => i.quantity <= i.minQuantity).length;
  const totalValue = items.reduce((acc, item) => acc + ((item.quantity || 0) * (item.cost || 0)), 0);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-border/40 pb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-sm">
            <Package className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[10px] font-black tracking-[0.2em] uppercase text-primary">Supply Chain</span>
            <h1 className="text-3xl font-black tracking-tighter text-foreground mt-0.5">Inventory Vault</h1>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
             <Input 
               placeholder="Scan SKU or Search..." 
               className="pl-10 h-11 rounded-xl font-bold text-sm"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
          </div>
          <Button className="h-11 gap-2 px-6 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20">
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
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total SKU Count</p>
              <p className="text-2xl font-black tracking-tight">{items.length}</p>
           </div>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-6 flex items-center gap-5">
           <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${lowStockCount > 0 ? 'bg-destructive/5 border-destructive/10' : 'bg-emerald-500/5 border-emerald-500/10'}`}>
              {lowStockCount > 0 ? <AlertTriangle className="w-6 h-6 text-destructive" /> : <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
           </div>
           <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Critical Reorder</p>
              <p className={`text-2xl font-black tracking-tight ${lowStockCount > 0 ? 'text-destructive' : ''}`}>{lowStockCount} Items</p>
           </div>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-6 flex items-center gap-5">
           <div className="w-12 h-12 bg-muted/50 rounded-2xl flex items-center justify-center border border-border/50">
              <DollarSign className="w-6 h-6 text-foreground/60" />
           </div>
           <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Estimated Asset Value</p>
              <p className="text-2xl font-black tracking-tight">GHS {totalValue.toLocaleString()}</p>
           </div>
        </div>
      </div>

      {/* Main Ledger Grid */}
      <div className="bg-card border border-border/50 rounded-3xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-24 text-center">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-40 mb-4" />
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Synchronizing Supply Graph...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-24 text-center flex flex-col items-center">
            <Grid className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <p className="font-bold text-lg text-foreground">No supply units matched.</p>
            <p className="text-sm text-muted-foreground">Adjust scan filter to verify shelf assets.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent bg-muted/20 border-b border-border/40">
                  <TableHead className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">SKU / Stock Reference</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Category</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Current Quantity</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest">Location Status</TableHead>
                  <TableHead className="px-6 text-[10px] font-black uppercase tracking-widest text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border/30">
                {filteredItems.map((item) => {
                  const isLow = item.quantity <= item.minQuantity;
                  const isCritical = item.quantity === 0;
                  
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
                         <Button variant="ghost" size="icon" className="w-8 h-8 rounded-lg opacity-50 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="w-4 h-4" />
                         </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
        
        <div className="border-t border-border/40 bg-muted/10 px-6 py-4 flex items-center justify-between">
           <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"/> Live Sync Active
           </p>
           <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              {filteredItems.length} Items Displayed
           </p>
        </div>
      </div>

    </div>
  );
}
