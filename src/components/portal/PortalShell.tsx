"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { PortalConfig } from "./portal-config";
import { PortalSidebar } from "./PortalSidebar";
import { PortalHeader } from "./PortalHeader";
import { MobileSheet } from "./MobileSheet";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

interface PortalShellProps {
  config: PortalConfig;
  children: React.ReactNode;
}

export function PortalShell({ config, children }: PortalShellProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`portal-collapsed-${config.portalSlug}`);
      return saved === "true";
    }
    return false;
  });
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem(`portal-collapsed-${config.portalSlug}`, String(next));
  };

  // Auth guard
  useEffect(() => {
    if (status !== "loading" && (!session || (config.allowedRoles.length > 0 && !config.allowedRoles.includes(session.user?.role as string)))) {
      router.push("/signin");
    }
  }, [session, status, config.allowedRoles, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin shadow-sm" />
      </div>
    );
  }

  if (!session || (config.allowedRoles.length > 0 && !config.allowedRoles.includes(session.user?.role as string))) {
    return null;
  }

  const userName = session.user?.name || "User";
  const userRole = (session.user?.role as string) || "";

  return (
    <ThemeProvider>
      <div className="min-h-screen flex bg-background text-foreground selection:bg-primary/20 selection:text-primary">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex lg:flex-col fixed top-0 left-0 bottom-0 z-40 bg-sidebar border-r border-sidebar-border/50 transition-all duration-300 ease-in-out shadow-sm
            ${isCollapsed ? "w-20" : "w-64"}
          `}
        >
          <PortalSidebar
            config={config}
            isCollapsed={isCollapsed}
            onToggleCollapse={toggleCollapse}
            userName={userName}
            userRole={userRole}
          />
        </aside>

        {/* Mobile Sidebar */}
        <MobileSheet isOpen={isMobileOpen} onClose={() => setIsMobileOpen(false)}>
          <PortalSidebar
            config={config}
            isCollapsed={false}
            onToggleCollapse={() => {}}
            onMobileClose={() => setIsMobileOpen(false)}
            userName={userName}
            userRole={userRole}
          />
        </MobileSheet>

        {/* Main Content Area */}
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out ${isCollapsed ? "lg:ml-20" : "lg:ml-64"}`}>
          <PortalHeader
            onMenuClick={() => setIsMobileOpen(true)}
            userName={userName}
            accentColor={config.accentColor}
          />
          <main className="flex-1 p-4 lg:p-8 max-w-[1600px] w-full mx-auto">
            {children}
          </main>
          
          {/* Subtle footer inside portal */}
          <footer className="p-6 border-t border-border/50 text-center">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest opacity-50">
              © {new Date().getFullYear()} Raymond Gray Limited
            </p>
          </footer>
        </div>
      </div>
    </ThemeProvider>
  );
}
