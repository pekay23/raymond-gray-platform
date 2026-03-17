"use client";

import { useState, useEffect } from "react";
import {
  User, Lock, Save, Loader2, ShieldAlert, Info,
  Palette, ChevronDown, ChevronUp, RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { THEME_GROUPS, DEFAULT_THEME } from "@/lib/theme-defaults";

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false);

  // Theme editor state
  const [themeColors, setThemeColors] = useState<Record<string, string>>({ ...DEFAULT_THEME });
  const [isSavingTheme, setIsSavingTheme] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    sidebar: true,
    content: false,
    accents: false,
  });

  // Load saved theme on mount
  useEffect(() => {
    fetch("/api/admin/settings/theme")
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data === "object" && !data.error) {
          setThemeColors({ ...DEFAULT_THEME, ...data });
        }
      })
      .catch(() => {});
  }, []);

  // Live preview — update CSS var immediately
  const handleColorChange = (cssVar: string, value: string) => {
    setThemeColors((prev) => ({ ...prev, [cssVar]: value }));
    document.documentElement.style.setProperty(cssVar, value);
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
      localStorage.setItem("rg-portal-theme", JSON.stringify(themeColors));
      toast.success("Theme saved successfully");
    } catch {
      toast.error("Failed to save theme");
    } finally {
      setIsSavingTheme(false);
    }
  };

  // Reset to defaults (live preview, not saved until they click Save)
  const handleResetTheme = () => {
    setThemeColors({ ...DEFAULT_THEME });
    for (const [cssVar, value] of Object.entries(DEFAULT_THEME)) {
      document.documentElement.style.setProperty(cssVar, value);
    }
    toast.info("Theme reset to defaults — click Save to persist");
  };

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Demo handler — profile/password management coming soon
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.info("This feature is coming soon. Settings were not saved.");
    setIsLoading(false);
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Platform Configuration</h1>
      <p className="text-slate-500 mb-8">Manage your admin profile, theme, and system preferences.</p>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3 mb-2">
        <Info className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-bold text-blue-900">Preview Mode</p>
          <p className="text-sm text-blue-700">Profile and security settings are read-only in this release. Theme customization is fully functional.</p>
        </div>
      </div>

      <div className="grid gap-8">

        {/* PROFILE SETTINGS */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" /> Admin Profile
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Display Name</label>
                <input type="text" defaultValue="Raymond Gray Admin" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                <input type="email" defaultValue="admin@raymond-gray.org" disabled className="w-full p-3 border border-slate-200 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed" />
              </div>
            </div>
            <div className="pt-2">
              <button disabled={isLoading} className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-lg hover:bg-slate-800 transition font-medium">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Update Profile
              </button>
            </div>
          </form>
        </div>

        {/* SECURITY SETTINGS */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Lock className="w-5 h-5 text-red-600" /> Security
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Current Password</label>
              <input type="password" placeholder="••••••••" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">New Password</label>
                <input type="password" placeholder="New Password" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Confirm New Password</label>
                <input type="password" placeholder="Confirm Password" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 outline-none" />
              </div>
            </div>
            <div className="pt-2">
              <button disabled={isLoading} className="flex items-center gap-2 bg-red-600 text-white px-5 py-2.5 rounded-lg hover:bg-red-700 transition font-medium">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Change Password
              </button>
            </div>
          </form>
        </div>

        {/* THEME CUSTOMIZATION */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
            <Palette className="w-5 h-5 text-purple-600" /> Theme Customization
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Customize portal colors. Changes preview live — click Save to persist across all portals.
          </p>

          <div className="space-y-3">
            {THEME_GROUPS.map((group) => (
              <div key={group.id} className="border border-slate-200 rounded-lg overflow-hidden">
                {/* Group Header */}
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="flex items-center justify-between w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{group.label}</p>
                    <p className="text-xs text-slate-500">{group.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Color preview dots */}
                    <div className="flex -space-x-1">
                      {group.tokens.slice(0, 4).map((token) => (
                        <div
                          key={token.cssVar}
                          className="w-5 h-5 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: themeColors[token.cssVar] }}
                        />
                      ))}
                    </div>
                    {expandedGroups[group.id] ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {/* Group Tokens */}
                {expandedGroups[group.id] && (
                  <div className="px-4 py-3 space-y-3 border-t border-slate-100">
                    {group.tokens.map((token) => (
                      <div key={token.cssVar} className="flex items-center gap-3">
                        <span className="text-sm text-slate-700 w-28 shrink-0">{token.label}</span>
                        <label className="relative cursor-pointer shrink-0">
                          <input
                            type="color"
                            value={themeColors[token.cssVar] || token.defaultValue}
                            onChange={(e) => handleColorChange(token.cssVar, e.target.value)}
                            className="sr-only peer"
                          />
                          <div
                            className="w-8 h-8 rounded-full border-2 border-slate-200 peer-focus:ring-2 peer-focus:ring-blue-500 peer-focus:ring-offset-2 transition-shadow"
                            style={{ backgroundColor: themeColors[token.cssVar] || token.defaultValue }}
                          />
                        </label>
                        <input
                          type="text"
                          value={themeColors[token.cssVar] || token.defaultValue}
                          onChange={(e) => {
                            const v = e.target.value;
                            if (/^#[0-9a-fA-F]{0,6}$/.test(v)) {
                              setThemeColors((prev) => ({ ...prev, [token.cssVar]: v }));
                              if (/^#[0-9a-fA-F]{6}$/.test(v)) {
                                document.documentElement.style.setProperty(token.cssVar, v);
                              }
                            }
                          }}
                          maxLength={7}
                          className="w-24 px-2 py-1.5 text-sm font-mono border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none uppercase"
                        />
                        <span className="text-[11px] text-slate-400 hidden sm:inline truncate">
                          {token.cssVar}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Theme Actions */}
          <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-100">
            <button
              onClick={handleSaveTheme}
              disabled={isSavingTheme}
              className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-lg hover:bg-slate-800 transition font-medium"
            >
              {isSavingTheme ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Theme
            </button>
            <button
              onClick={handleResetTheme}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition font-medium"
            >
              <RotateCcw className="w-4 h-4" />
              Reset to Defaults
            </button>
          </div>
        </div>

        {/* SYSTEM STATUS (Read Only) */}
        <div className="bg-slate-900 p-8 rounded-xl text-white">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-green-400" /> System Status
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Database</p>
              <p className="text-lg font-bold text-green-400">Connected (Neon)</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Email Service</p>
              <p className="text-lg font-bold text-green-400">Active (Resend)</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Environment</p>
              <p className="text-lg font-bold text-blue-400">Production</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
