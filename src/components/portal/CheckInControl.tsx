"use client";

import { useEffect, useState } from "react";
import { MapPin, LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

interface FacilityOpt { id: string; name: string }
interface Current { id: string; facility?: { id: string; name: string } | null; checkInAt: string; manualOverride: boolean }

const SELECT = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

/** Technician on-site check-in with browser-geolocation geofencing. */
export function CheckInControl() {
  const [current, setCurrent] = useState<Current | null>(null);
  const [facilities, setFacilities] = useState<FacilityOpt[]>([]);
  const [open, setOpen] = useState(false);
  const [facilityId, setFacilityId] = useState("");
  const [busy, setBusy] = useState(false);
  const [allowOverride, setAllowOverride] = useState(false);

  useEffect(() => {
    fetch("/api/technician/checkin").then(r => r.ok ? r.json() : { current: null }).then(d => setCurrent(d.current)).catch(() => {});
    fetch("/api/admin/facilities").then(r => r.ok ? r.json() : []).then(d => setFacilities(Array.isArray(d) ? d : d.data ?? [])).catch(() => {});
  }, []);

  const getPosition = () =>
    new Promise<GeolocationPosition | null>((resolve) => {
      if (!("geolocation" in navigator)) return resolve(null);
      navigator.geolocation.getCurrentPosition((p) => resolve(p), () => resolve(null), { enableHighAccuracy: true, timeout: 8000 });
    });

  const checkIn = async (override = false) => {
    if (!facilityId) { toast.error("Select a property"); return; }
    setBusy(true);
    try {
      const pos = await getPosition();
      const body = {
        facilityId,
        latitude: pos?.coords.latitude ?? null,
        longitude: pos?.coords.longitude ?? null,
        manualOverride: override,
      };
      const res = await fetch("/api/technician/checkin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.status === 422) {
        const d = await res.json();
        setAllowOverride(true);
        toast.error(d.message || "You appear to be out of range.");
        return;
      }
      if (!res.ok) { toast.error("Check-in failed"); return; }
      const d = await res.json();
      setCurrent(d.current);
      setOpen(false);
      setAllowOverride(false);
      toast.success("Checked in" + (d.current?.manualOverride ? " (unverified location)" : ""));
    } finally { setBusy(false); }
  };

  const checkOut = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/technician/checkin", { method: "PATCH" });
      if (res.ok) { setCurrent(null); toast.success("Checked out"); }
    } finally { setBusy(false); }
  };

  if (current) {
    return (
      <Button variant="outline" size="sm" onClick={checkOut} disabled={busy} className="gap-2 rounded-xl border-green-500/40 text-green-600">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
        On site{current.facility?.name ? ` · ${current.facility.name}` : ""}
        <LogOut className="h-3.5 w-3.5 opacity-60" />
      </Button>
    );
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="gap-2 rounded-xl">
        <MapPin className="h-4 w-4" /> Check in
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader><DialogTitle>Check in on site</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-xs text-muted-foreground">Select the property you&apos;ve arrived at. We&apos;ll verify your location.</p>
            <select className={SELECT} value={facilityId} onChange={(e) => { setFacilityId(e.target.value); setAllowOverride(false); }}>
              <option value="">— Select property —</option>
              {facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
            {allowOverride && (
              <p className="text-xs text-amber-600 bg-amber-500/10 rounded-lg p-2">
                Location couldn&apos;t be verified. If GPS is poor, you can check in anyway — it will be flagged as unverified.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            {allowOverride ? (
              <Button onClick={() => checkIn(true)} disabled={busy} variant="destructive">{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Check in anyway</Button>
            ) : (
              <Button onClick={() => checkIn(false)} disabled={busy || !facilityId}>{busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Check in</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
