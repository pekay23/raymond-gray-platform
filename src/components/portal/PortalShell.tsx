"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { PortalConfig } from "./portal-config";
import { PortalSidebar } from "./PortalSidebar";
import { PortalHeader } from "./PortalHeader";
import { MobileSheet } from "./MobileSheet";
import { ThemeProvider } from "./ThemeProvider";

interface PortalShellProps {
  config: PortalConfig;
  children: React.ReactNode;
}

export function PortalShell({ config, children }: PortalShellProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Persist collapse state
  useEffect(() => {
    const saved = localStorage.getItem(`portal-collapsed-${config.portalSlug}`);
    if (saved === "true") setIsCollapsed(true);
  }, [config.portalSlug]);

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem(`portal-collapsed-${config.portalSlug}`, String(next));
  };

  // Auth guard
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[--color-content]">
        <div className="w-7 h-7 border-2 border-zinc-200 border-t-zinc-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!session || (config.allowedRoles.length > 0 && !config.allowedRoles.includes(session.user?.role as string))) {
    router.push("/signin");
    return null;
  }

  const userName = session.user?.name || "User";
  const userRole = (session.user?.role as string) || "";

  return (
    <ThemeProvider>
    <div className="min-h-screen flex bg-[--color-content]">
      {/* Desktop Sidebar */}
      <aside
        className={`portal-sidebar hidden lg:flex lg:flex-col fixed top-0 left-0 bottom-0 z-40 bg-[--color-shell] border-r border-[--color-shell-border] transition-all duration-200 ease-in-out
          ${isCollapsed ? "w-16" : "w-60"}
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

      {/* Main Content */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-200 ${isCollapsed ? "lg:ml-16" : "lg:ml-60"}`}>
        <PortalHeader
          onMenuClick={() => setIsMobileOpen(true)}
          userName={userName}
          accentColor={config.accentColor}
        />
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
    </ThemeProvider>
  );
}
