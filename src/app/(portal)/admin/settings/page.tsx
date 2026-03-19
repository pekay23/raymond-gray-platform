"use client";

import { useState, useEffect } from "react";
import {
  User, Lock, Save, Loader2, ShieldAlert, Info,
  Palette, ChevronDown, ChevronUp, RotateCcw,
  Cpu, HardDrive, Globe, Zap
} from "lucide-react";
import { toast } from "sonner";
import { THEME_GROUPS, DEFAULT_THEME, DEFAULT_DARK_THEME, THEME_PRESETS, DEFAULT_PRESET_ID } from "@/lib/theme-defaults";
import { injectThemeStyle } from "@/components/providers/ThemeProvider";
import { Check, Monitor, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

interface SystemStatus {
  database: { status: string; host: string };
  service: { status: string; host: string };
  engine: { status: string; host: string };
  latency: { status: string; host: string };
}

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false);

  // Theme selection state
  const { theme, setTheme, resolvedTheme } = useTheme();
  // editMode follows the active theme — editing dark colors when dark mode is on
  const editMode: "light" | "dark" = resolvedTheme === "dark" ? "dark" : "light";
  const [themeColors, setThemeColors] = useState<{ light: Record<string, string>, dark: Record<string, string> }>({
    light: { ...DEFAULT_THEME },
    dark: { ...DEFAULT_DARK_THEME },
  });
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [isSavingTheme, setIsSavingTheme] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    primary: true,
    base: true,
    advanced: false,
  });

  // System Status State
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [isStatusLoading, setIsStatusLoading] = useState(true);

  // Load saved theme on mount
  useEffect(() => {
    fetch("/api/admin/settings/theme")
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data === "object" && !data.error) {
          if (data.light && data.dark) {
            setThemeColors({ 
              light: { ...DEFAULT_THEME, ...data.light }, 
              dark: { ...DEFAULT_DARK_THEME, ...data.dark } 
            });
          } else {
            // Migration for old flat data — treat as light palette only
            setThemeColors({ 
              light: { ...DEFAULT_THEME, ...data }, 
              dark: { ...DEFAULT_DARK_THEME } 
            });
          }
        }
      })
      .catch(() => {});

    // Fetch System Status
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/admin/system/status");
        if (res.ok) {
          const data = await res.json();
          setSystemStatus(data);
        }
      } catch (e) {
        console.error("Status fetch failed", e);
      } finally {
        setIsStatusLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  // Live preview — immediately re-inject the full :root/.dark style block
  const handleColorChange = (cssVar: string, value: string) => {
    setThemeColors((prev) => {
      const next = { ...prev, [editMode]: { ...prev[editMode], [cssVar]: value } };
      injectThemeStyle(next.light, next.dark);
      return next;
    });
    setActivePreset(null);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = THEME_PRESETS.find(p => p.id === presetId);
    if (!preset) return;

    setActivePreset(presetId);
    // Apply the full preset to BOTH modes at once so toggling keeps the palette consistent
    const next = {
      light: { ...themeColors.light, ...preset.light },
      dark:  { ...themeColors.dark,  ...preset.dark  },
    };
    setThemeColors(next);
    injectThemeStyle(next.light, next.dark);
    toast.success(`${preset.label} theme applied`);
  };

  // Save theme to database
  const handleSaveTheme = async () => {
    setIsSavingTheme(true);
    try {
      const res = await fetch("/api/admin/settings/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(themeColors),
      });
      if (!res.ok) throw new Error();
      toast.success("Theme saved successfully");
    } catch {
      toast.error("Failed to save theme");
    } finally {
      setIsSavingTheme(false);
    }
  };

  // Reset to defaults
  const handleResetTheme = () => {
    const next = {
      light: { ...DEFAULT_THEME },
      dark:  { ...DEFAULT_DARK_THEME },
    };
    setThemeColors(next);
    injectThemeStyle(next.light, next.dark);
    setActivePreset(DEFAULT_PRESET_ID);
    toast.info("Theme reset to defaults");
  };

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Demo handler
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.info("Protocol Update: Profile management locked in this deployment.");
    setIsLoading(false);
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto pb-20">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Settings</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage your account, security, and theme.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-xl">
           <Zap className="w-4 h-4 text-primary fill-current" />
           <span className="text-[10px] font-black text-primary uppercase tracking-widest">Administrator</span>
        </div>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 flex items-start gap-5 shadow-sm">
        <div className="bg-primary text-primary-foreground p-2 rounded-lg shadow-lg shadow-primary/20">
          <Info className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-black text-foreground tracking-tight">Profile Locked</p>
          <p className="text-sm text-muted-foreground font-medium leading-relaxed mt-1">Profile and security settings are read-only in this demo. Visual identity (Theme) remains fully modifiable.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">

        {/* LEFT COLUMN: Profile & Security */}
        <div className="lg:col-span-12 space-y-10">
          
          <div className="grid md:grid-cols-2 gap-10">
            {/* PROFILE SETTINGS */}
            <div className="bg-card p-8 rounded-3xl shadow-sm border border-border/50 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-black text-foreground uppercase tracking-widest text-[11px]">Profile</h2>
                </div>
                <div className="h-px bg-border flex-1 ml-6 opacity-50"></div>
              </div>
              
              <form onSubmit={handleSave} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 opacity-60">Display Name</label>
                    <input type="text" defaultValue="Raymond Gray Admin" className="w-full px-4 py-3 bg-muted/20 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 opacity-60">Email</label>
                    <input type="email" defaultValue="admin@raymond-gray.org" disabled className="w-full px-4 py-3 bg-muted/40 border border-border rounded-xl text-muted-foreground cursor-not-allowed text-sm font-bold italic" />
                  </div>
                </div>
                <button disabled={isLoading} className="w-full flex items-center justify-center gap-3 bg-foreground text-background px-6 py-3.5 rounded-xl hover:opacity-90 transition-all font-black text-xs uppercase tracking-widest shadow-xl shadow-foreground/10 active:scale-[0.98]">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Update Profile
                </button>
              </form>
            </div>

            {/* SECURITY SETTINGS */}
            <div className="bg-card p-8 rounded-3xl shadow-sm border border-border/50 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-destructive" />
                  <h2 className="text-lg font-black text-foreground uppercase tracking-widest text-[11px]">Security</h2>
                </div>
                <div className="h-px bg-border flex-1 ml-6 opacity-30"></div>
              </div>

              <form onSubmit={handleSave} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 opacity-60">Current Password</label>
                  <input type="password" placeholder="••••••••" className="w-full px-4 py-3 bg-muted/20 border border-border rounded-xl focus:ring-2 focus:ring-destructive/20 focus:border-destructive outline-none transition-all text-sm font-bold" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 opacity-60">New Password</label>
                    <input type="password" placeholder="New Secret" className="w-full px-4 py-3 bg-muted/20 border border-border rounded-xl focus:ring-2 focus:ring-destructive/20 focus:border-destructive outline-none transition-all text-sm font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 opacity-60">Confirm New Password</label>
                    <input type="password" placeholder="Confirm Secret" className="w-full px-4 py-3 bg-muted/20 border border-border rounded-xl focus:ring-2 focus:ring-destructive/20 focus:border-destructive outline-none transition-all text-sm font-bold" />
                  </div>
                </div>
                <button disabled={isLoading} className="w-full flex items-center justify-center gap-3 bg-destructive text-destructive-foreground px-6 py-3.5 rounded-xl hover:opacity-90 transition-all font-black text-xs uppercase tracking-widest shadow-xl shadow-destructive/10 active:scale-[0.98]">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
                  Update Password
                </button>
              </form>
            </div>
          </div>

          {/* THEME CUSTOMIZATION */}
          <div className="bg-card rounded-3xl shadow-sm border border-border/50 overflow-hidden">
            <div className="p-8 border-b border-border/50 bg-muted/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 text-primary border border-primary/20 rounded-2xl flex items-center justify-center">
                  <Palette className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-foreground tracking-tight">Theme Settings</h2>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-60 mt-1">Customize the platform look and feel.</p>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-12">
              {/* MODE SELECTION */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Theme Mode</h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: "light", label: "Light", icon: Sun },
                    { id: "dark", label: "Dark", icon: Moon },
                    { id: "system", label: "System", icon: Monitor },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => setTheme(mode.id)}
                      className={`flex items-center justify-center gap-3 p-4 rounded-2xl border transition-all 
                        ${theme === mode.id 
                          ? "bg-primary/10 border-primary text-primary shadow-lg shadow-primary/5" 
                          : "bg-muted/5 border-border hover:bg-muted/10 text-muted-foreground"
                        }`}
                    >
                      <mode.icon className="w-4 h-4" />
                      <span className="text-xs font-black uppercase tracking-widest">{mode.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* PRESET GALLERY */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Theme Presets</h3>
                  <div className="h-px bg-border flex-1 ml-6 opacity-30"></div>
                </div>
                
                <div className="grid sm:grid-cols-3 gap-6">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => handleApplyPreset(preset.id)}
                      className={`group relative p-6 rounded-4xl border-2 transition-all text-left overflow-hidden
                        ${activePreset === preset.id 
                          ? "border-primary bg-primary/5 shadow-2xl shadow-primary/10" 
                          : "border-border hover:border-primary/30 bg-muted/5 hover:bg-muted/10 grayscale-[0.5] hover:grayscale-0"
                        }`}
                    >
                      {activePreset === preset.id && (
                        <div className="absolute top-4 right-4 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg animate-in zoom-in duration-300">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                      
                      <div className="space-y-4">
                        <div className="flex gap-2">
                          <div className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: preset[editMode]["--primary"] }}></div>
                          <div className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: preset[editMode]["--sidebar"] ?? preset[editMode]["--background"] }}></div>
                          <div className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: preset[editMode]["--background"] }}></div>
                        </div>
                        <div>
                          <p className="text-sm font-black text-foreground uppercase tracking-tight">{preset.label}</p>
                          <p className="text-[10px] font-bold text-muted-foreground opacity-60">System Preset</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-6">
                <div className="flex items-center gap-3">
                  <Palette className="w-4 h-4 text-muted-foreground" />
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Advanced Colors</h3>
                </div>
                <button 
                  onClick={() => toggleGroup("advanced")}
                  className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
                >
                  {expandedGroups["advanced"] ? "Collapse Editor" : "Open Color Editor"}
                </button>
              </div>

              {expandedGroups["advanced"] && (
                <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">

                  {/* EDITING MODE INDICATOR — follows the active theme toggle above */}
                  <div className="flex items-center gap-4 p-4 bg-muted/10 border border-border/50 rounded-2xl">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      editMode === "dark"
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "bg-amber-500/5 text-amber-500 border border-amber-500/20"
                    }`}>
                      {editMode === "dark" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                      Editing {editMode === "dark" ? "Dark" : "Light"} Mode
                    </div>
                    <p className="text-xs font-bold text-muted-foreground">Use the Theme Mode buttons above to switch which palette you&apos;re editing.</p>
                  </div>

                  <div className="grid gap-4">
                    {THEME_GROUPS.map((group) => (
                      <div key={group.id} className="border border-border/50 rounded-2xl overflow-hidden group/item">
                        <button
                          onClick={() => toggleGroup(group.id)}
                          className="flex items-center justify-between w-full px-6 py-5 bg-muted/5 hover:bg-muted/10 transition-all text-left"
                        >
                          <div className="flex gap-4 items-center">
                            <div className={`w-2 h-10 rounded-full bg-primary opacity-20 transition-opacity group-hover/item:opacity-100`}></div>
                            <div>
                              <p className="text-sm font-black text-foreground uppercase tracking-widest">{group.label}</p>
                              <p className="text-[11px] font-medium text-muted-foreground italic opacity-70 tracking-tight">{group.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="flex -space-x-3">
                              {group.tokens.slice(0, 4).map((token) => (
                                <div
                                  key={token.cssVar}
                                  className="w-8 h-8 rounded-xl border-4 border-card shadow-lg"
                                  style={{ backgroundColor: (themeColors[editMode][token.cssVar] || token.defaultValue) }}
                                />
                              ))}
                            </div>
                            <div className="p-2 rounded-lg bg-card border border-border/50 text-muted-foreground shadow-sm">
                              {expandedGroups[group.id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </div>
                          </div>
                        </button>

                        {expandedGroups[group.id] && (
                          <div className="px-8 py-8 space-y-6 border-t border-border/30 bg-card/30">
                            <div className="grid md:grid-cols-2 gap-x-12 gap-y-6">
                              {group.tokens.map((token) => (
                                <div key={token.cssVar} className="flex items-center justify-between gap-4 p-4 rounded-2xl hover:bg-muted/10 transition-colors border border-transparent hover:border-border/50">
                                  <div className="space-y-1">
                                    <span className="text-xs font-black text-foreground uppercase tracking-widest block">{token.label}</span>
                                    <span className="text-[10px] font-mono text-muted-foreground opacity-50 block uppercase tracking-tighter">{token.cssVar}</span>
                                  </div>
                                  
                                  <div className="flex items-center gap-4">
                                    <input
                                      type="text"
                                      value={themeColors[editMode][token.cssVar] || token.defaultValue}
                                      onChange={(e) => {
                                        const v = e.target.value;
                                        setThemeColors((prev) => ({ 
                                          ...prev, 
                                          [editMode]: { ...prev[editMode], [token.cssVar]: v } 
                                        }));
                                        document.documentElement.style.setProperty(token.cssVar, v);
                                      }}
                                      className="w-32 px-4 py-2 text-[11px] font-mono font-black border border-border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none uppercase bg-card text-center shadow-inner"
                                    />
                                    <label className="relative cursor-pointer group/clr">
                                      <input
                                        type="color"
                                        value={themeColors[editMode][token.cssVar] || token.defaultValue}
                                        onChange={(e) => handleColorChange(token.cssVar, e.target.value)}
                                        className="sr-only"
                                      />
                                      <div
                                        className="w-12 h-12 rounded-xl border-4 border-card shadow-xl group-hover/clr:scale-110 transition-transform active:scale-95"
                                        style={{ backgroundColor: (themeColors[editMode][token.cssVar] || token.defaultValue) }}
                                      />
                                    </label>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 mt-10 pt-10 border-t border-border/30">
                <button
                  onClick={handleSaveTheme}
                  disabled={isSavingTheme}
                  className="flex items-center gap-3 bg-primary text-primary-foreground px-8 py-4 rounded-2xl hover:opacity-90 transition-all font-black text-xs uppercase tracking-widest shadow-2xl shadow-primary/20 active:scale-[0.98]"
                >
                  {isSavingTheme ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Theme
                </button>
                <button
                  onClick={handleResetTheme}
                  className="flex items-center gap-3 px-8 py-4 rounded-2xl border border-border text-foreground hover:bg-muted/30 transition-all font-black text-xs uppercase tracking-widest active:scale-[0.98]"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset to Defaults
                </button>
              </div>
            </div>
          </div>

          {/* SYSTEM STATUS */}
          <div className="bg-foreground text-background p-10 rounded-3xl shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <Cpu className="w-64 h-64" />
            </div>
            
            <div className="relative z-10 space-y-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center border border-primary/20">
                  <ShieldAlert className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl font-black tracking-tighter">System Status</h2>
              </div>

              <div className="grid md:grid-cols-4 gap-10">
                <StatusItem 
                  icon={<HardDrive className="w-4 h-4" />} 
                  label="Database" 
                  value={isStatusLoading ? "Syncing..." : systemStatus?.database.status ?? "Offline"} 
                  host={isStatusLoading ? "Neon PostgreSQL" : systemStatus?.database.host ?? "PostgreSQL"} 
                  isLoading={isStatusLoading}
                />
                <StatusItem 
                  icon={<Globe className="w-4 h-4" />} 
                  label="Service" 
                  value={isStatusLoading ? "Syncing..." : systemStatus?.service.status ?? "Offline"} 
                  host={isStatusLoading ? "Resend API" : systemStatus?.service.host ?? "API Service"} 
                  isLoading={isStatusLoading}
                />
                <StatusItem 
                  icon={<Cpu className="w-4 h-4" />} 
                  label="Engine" 
                  value={isStatusLoading ? "Production" : systemStatus?.engine.status ?? "Production"} 
                  host={isStatusLoading ? "Next.js 15.x" : systemStatus?.engine.host ?? "Next.js"} 
                  isLoading={isStatusLoading}
                />
                <StatusItem 
                  icon={<Zap className="w-4 h-4" />} 
                  label="Latency" 
                  value={isStatusLoading ? "Checking..." : systemStatus?.latency.status ?? "N/A"} 
                  host={isStatusLoading ? "Optimal" : systemStatus?.latency.host ?? "Checking..."} 
                  isLoading={isStatusLoading}
                />
              </div>
            </div>
          </div>

        </div>
      </div>
      
      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 pb-10">
        Raymond Gray Platform v4.0.5
      </p>
    </div>
  );
}

function StatusItem({ icon, label, value, host, isLoading }: { icon: React.ReactNode, label: string, value: string, host: string, isLoading?: boolean }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 opacity-40">
        {icon}
        <p className="text-[10px] font-black uppercase tracking-widest">{label}</p>
      </div>
      <div className={isLoading ? "animate-pulse" : ""}>
        <p className={`text-lg font-black tracking-tight leading-none mb-1 ${
          value === 'Connected' || value === 'Operational' || value === 'Optimal' || value === 'Production'
            ? 'text-primary' 
            : value === 'Error' || value === 'Disconnected'
            ? 'text-destructive'
            : 'text-amber-500'
        }`}>{value}</p>
        <p className="text-[10px] font-bold text-background/40 uppercase tracking-tighter">{host}</p>
      </div>
    </div>
  );
}
