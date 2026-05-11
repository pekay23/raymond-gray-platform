"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import type { CSSProperties } from "react";
import type { PortalConfig } from "./portal-config";
import { PortalSidebar } from "./PortalSidebar";
import { PortalHeader } from "./PortalHeader";
import { MobileSheet } from "./MobileSheet";

interface PortalShellProps {
  config: PortalConfig;
  children: React.ReactNode;
}

export function PortalShell({ config, children }: PortalShellProps) {
  const { data: session, status } = useSession();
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

  // Middleware handles auth redirects — just show loading spinner while session hydrates
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin shadow-sm" />
      </div>
    );
  }

  const userName = session?.user?.name || "User";
  const userRole = (session?.user?.role as string) || "";
  const shellStyle = {
    "--portal-accent": config.accentColor,
    "--portal-image": `url(${config.portalImage})`,
  } as CSSProperties;

  return (
    <>
      <a href="#main-content" className="skip-to-main">Skip to main content</a>
      <div
        className={`rg-portal rg-portal--${config.portalSlug} min-h-screen flex overflow-x-hidden bg-background text-foreground selection:bg-primary/20 selection:text-primary`}
        style={shellStyle}
      >
        <div className="portal-atmosphere" aria-hidden="true" />
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex lg:flex-col fixed top-0 left-0 bottom-0 z-40 bg-sidebar border-r border-sidebar-border/50 transition-all duration-300 ease-in-out shadow-sm portal-sidebar-frame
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
        <div className={`flex-1 flex flex-col min-h-screen overflow-x-hidden transition-all duration-300 ease-in-out ${isCollapsed ? "lg:ml-20" : "lg:ml-64"}`}>
          <PortalHeader
            onMenuClick={() => setIsMobileOpen(true)}
            config={config}
          />
          <section className="portal-context-bar" aria-label={`${config.portalName} portal context`}>
            <div>
              <span className="portal-eyebrow"><span>{config.portalIndex}</span>{config.portalKicker}</span>
              <p>{config.portalTagline}</p>
            </div>
            <div className="portal-context-image" aria-hidden="true" />
          </section>
          <main id="main-content" className="flex-1 p-4 lg:px-6 lg:py-8 w-full relative">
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
    </>
  );
}
