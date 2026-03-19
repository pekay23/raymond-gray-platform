import { auth } from "@/lib/auth";
import { User, Mail, Shield, Activity, Zap, ShieldCheck, CheckSquare } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";

export default async function TechnicianProfilePage() {
  const session = await auth();

  if (!session) {
    return (
      <div className="p-12 text-center bg-card border border-border rounded-3xl animate-in fade-in duration-500">
        <ShieldCheck className="w-12 h-12 text-destructive mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Access Denied</h3>
        <p className="text-muted-foreground mt-2">Authentication failure: Unauthorized access to profile sector.</p>
      </div>
    );
  }

  // Fetch recent jobs for technician
  const recentJobs = await prisma.inquiry.findMany({
    where: { technicianId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto pb-20">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-primary-foreground text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-xl shadow-primary/10">
              Profile
            </span>
            <span className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest opacity-50">Role: {session.user.role}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight leading-none">Profile</h1>
          <p className="text-muted-foreground text-sm font-medium">Manage your account and work history.</p>
        </div>
      </div>

      {/* PROFILE CARD */}
      <div className="bg-card rounded-[2.5rem] shadow-2xl border border-border/50 overflow-hidden group">
        <div className="bg-foreground h-40 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary opacity-5 group-hover:opacity-10 transition-opacity"></div>
          <div className="absolute -right-10 -bottom-10 opacity-5">
            <User className="w-64 h-64" />
          </div>
          
          <div className="absolute -bottom-14 left-10 p-1.5 bg-card rounded-4xl shadow-2xl">
            <div className="w-28 h-28 bg-primary rounded-[1.8rem] flex items-center justify-center text-primary-foreground text-4xl font-black shadow-inner">
              {session.user.name?.charAt(0) || "U"}
            </div>
          </div>
        </div>

        <div className="pt-20 pb-12 px-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
            <div className="space-y-1">
              <h2 className="text-3xl font-black text-foreground tracking-tighter leading-none">{session.user.name}</h2>
              <div className="flex items-center gap-3">
                <span className="text-primary font-black text-[10px] uppercase tracking-widest">Technician</span>
                <div className="w-1 h-1 bg-border rounded-full"></div>
                <span className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest opacity-50">Member Since 2024</span>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-xl text-[10px] font-black uppercase tracking-widest">
               <ShieldCheck className="w-4 h-4" /> Identity Verified
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <ProfileField icon={<Mail className="w-4 h-4" />} label="Email" value={session.user.email} />
            <ProfileField icon={<Shield className="w-4 h-4" />} label="Role" value={session.user.role} />
            <ProfileField icon={<Zap className="w-4 h-4" />} label="User ID" value={session.user.id.slice(0, 8).toUpperCase()} />
          </div>
        </div>
      </div>

      {/* RECENT JOBS SECTION */}
      <div className="bg-card rounded-[2.5rem] shadow-xl border border-border/50 p-10 space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
              <CheckSquare className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-black text-foreground tracking-tighter">Recent Jobs</h3>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-50">Your recently completed jobs.</p>
            </div>
          </div>
          <Activity className="w-6 h-6 text-muted-foreground/20" />
        </div>

        {recentJobs.length === 0 ? (
          <div className="p-12 text-center bg-muted/20 border border-dashed border-border rounded-4xl">
            <p className="text-muted-foreground font-bold italic text-sm">No jobs found.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {recentJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between p-6 bg-muted/10 rounded-[1.8rem] border border-transparent hover:border-primary/30 hover:bg-primary/5 transition-all group"
              >
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-card rounded-2xl border border-border group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground flex items-center justify-center transition-all shadow-sm">
                    <CheckSquare className="w-6 h-6 opacity-60 group-hover:opacity-100" />
                  </div>
                  <div>
                    <p className="font-black text-foreground text-lg tracking-tight group-hover:text-primary transition-colors">
                      {job.name || "Field Job"}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-50">{format(new Date(job.createdAt), "PP")}</span>
                      <div className="w-1 h-1 bg-border rounded-full"></div>
                      <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{job.status}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <p className="text-center text-[10px] font-black text-muted-foreground uppercase tracking-[0.5em] opacity-30 pt-10">
        Raymond Gray User Profile
      </p>
    </div>
  );
}

function ProfileField({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | null | undefined }) {
  return (
    <div className="p-6 bg-muted/20 rounded-[1.8rem] border border-border/30 hover:bg-card transition-colors group/field">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-card rounded-xl border border-border group-hover/field:text-primary transition-colors">
          {icon}
        </div>
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] opacity-50">{label}</p>
      </div>
      <p className="text-foreground font-black tracking-tight text-sm break-all">{value || "NONE REGISTERED"}</p>
    </div>
  );
}
