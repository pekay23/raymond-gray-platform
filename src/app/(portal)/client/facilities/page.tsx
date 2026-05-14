import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MapPin, Wrench, Clock, CheckCircle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { format } from "date-fns";

export default async function ClientFacilitiesPage() {
  const session = await auth();
  if (!session) {
    redirect("/signin?callbackUrl=/client/facilities");
  }

  const email = session.user.email || "";

  const [inquiries, vehicleBookings] = await Promise.all([
    prisma.inquiry.findMany({
      where: { email },
      select: {
        id: true,
        address: true,
        status: true,
        message: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.vehicleBooking.findMany({
      where: { email },
      select: {
        id: true,
        location: true,
        status: true,
        vehicleMake: true,
        vehicleModel: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // Group by location
  const locationMap = new Map<
    string,
    { jobs: number; active: number; completed: number; lastDate: Date; items: { id: string | number; label: string; status: string; date: Date; kind: "inquiry" | "vehicle" }[] }
  >();

  for (const inq of inquiries) {
    const loc = inq.address?.trim() || "Unspecified Location";
    const entry = locationMap.get(loc) || { jobs: 0, active: 0, completed: 0, lastDate: inq.createdAt, items: [] };
    entry.jobs++;
    if (inq.status === "IN_PROGRESS" || inq.status === "ASSIGNED") entry.active++;
    if (inq.status === "RESOLVED") entry.completed++;
    if (inq.createdAt > entry.lastDate) entry.lastDate = inq.createdAt;
    entry.items.push({ id: inq.id, label: inq.message.substring(0, 60), status: inq.status, date: inq.createdAt, kind: "inquiry" });
    locationMap.set(loc, entry);
  }

  for (const vb of vehicleBookings) {
    const loc = vb.location?.trim() || "Unspecified Location";
    const entry = locationMap.get(loc) || { jobs: 0, active: 0, completed: 0, lastDate: vb.createdAt, items: [] };
    entry.jobs++;
    if (vb.status === "IN_PROGRESS" || vb.status === "APPROVED") entry.active++;
    if (vb.status === "COMPLETED" || vb.status === "PAID") entry.completed++;
    if (vb.createdAt > entry.lastDate) entry.lastDate = vb.createdAt;
    entry.items.push({ id: vb.id, label: `${vb.vehicleMake} ${vb.vehicleModel}`, status: vb.status, date: vb.createdAt, kind: "vehicle" });
    locationMap.set(loc, entry);
  }

  const facilities = Array.from(locationMap.entries())
    .map(([location, data]) => ({ location, ...data }))
    .sort((a, b) => b.lastDate.getTime() - a.lastDate.getTime());

  const totalLocations = facilities.length;
  const totalActive = facilities.reduce((s, f) => s + f.active, 0);
  const totalCompleted = facilities.reduce((s, f) => s + f.completed, 0);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">My Facilities</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Locations where you have active or past service requests.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-blue-500/10 rounded-xl flex items-center justify-center shrink-0 border border-blue-500/20">
              <MapPin className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Locations</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">{totalLocations}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-amber-500/10 rounded-xl flex items-center justify-center shrink-0 border border-amber-500/20">
              <Wrench className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Active Jobs</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">{totalActive}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-emerald-500/10 rounded-xl flex items-center justify-center shrink-0 border border-emerald-500/20">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Completed</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">{totalCompleted}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Facilities List */}
      {facilities.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <MapPin className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">No facility locations found yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {facilities.map((facility) => (
            <Card key={facility.location} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0 border border-primary/20">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-bold">{facility.location}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {facility.jobs} job{facility.jobs !== 1 ? "s" : ""} &middot; Last activity {format(facility.lastDate, "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs shrink-0">
                    {facility.active > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20 font-bold">
                        <Clock className="w-3 h-3" /> {facility.active} active
                      </span>
                    )}
                    {facility.completed > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-bold">
                        <CheckCircle className="w-3 h-3" /> {facility.completed} done
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="divide-y divide-border">
                  {facility.items.slice(0, 3).map((item) => (
                    <Link
                      key={`${item.kind}-${item.id}`}
                      href={`/client/requests/${item.id}`}
                      className="flex items-center justify-between py-2.5 group hover:bg-muted/30 px-2 rounded-md transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          item.kind === "vehicle" ? "bg-amber-500/10 text-amber-600" : "bg-blue-500/10 text-blue-600"
                        }`}>
                          {item.kind === "vehicle" ? "VEH" : "SVC"}
                        </span>
                        <span className="text-sm text-foreground/80 truncate">{item.label}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </Link>
                  ))}
                  {facility.items.length > 3 && (
                    <p className="text-xs text-muted-foreground py-2 pl-2">
                      +{facility.items.length - 3} more
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
