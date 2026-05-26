"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { type PortalType, portalConfigs } from "./portal-config";
import { PortalSidebar } from "./PortalSidebar";
import { PortalHeader } from "./PortalHeader";
import { MobileSheet } from "./MobileSheet";

interface PortalShellProps {
  portalType: PortalType;
  children: React.ReactNode;
  userName: string;
  userRole: string;
}

export function PortalShell({ portalType, children, userName, userRole }: PortalShellProps) {
  const config = portalConfigs[portalType];

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(`portal-collapsed-${config.portalSlug}`);
    const timer = setTimeout(() => setIsCollapsed(saved === "true"), 0);
    return () => clearTimeout(timer);
  }, [config.portalSlug]);

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem(`portal-collapsed-${config.portalSlug}`, String(next));
  };

  const shellStyle = {
    "--portal-image": `url(${config.portalImage})`,
  } as CSSProperties;

  return (
    <>
      <a href="#main-content" className="skip-to-main">Skip to main content</a>
      <div
        className={`rg-portal rg-portal--${config.portalSlug} h-screen flex bg-background text-foreground selection:bg-primary/20 selection:text-primary`}
        style={shellStyle}
      >
        {/* Desktop Sidebar */}
        <aside
          className={`fixed top-0 bottom-0 left-0 z-40 hidden border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-out lg:flex lg:flex-col
            ${isCollapsed ? "w-16" : "w-[17rem]"}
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

        {/* Main Content Area — only <main> scrolls, header stays sticky at viewport top */}
        <div className={`flex flex-1 min-w-0 flex-col h-screen transition-[margin-left] duration-200 ease-out ${isCollapsed ? "lg:ml-16" : "lg:ml-[17rem]"}`}>
          <PortalHeader
            onMenuClick={() => setIsMobileOpen(true)}
            config={config}
          />
          <main id="main-content" className="flex-1 overflow-y-auto overflow-x-clip no-scrollbar p-4 lg:px-6 lg:py-8">
            {children}
          </main>
          
          {/* Subtle footer inside portal */}
          <footer className="border-t border-border/60 p-5 text-center">
            <p className="text-[11px] font-medium uppercase text-muted-foreground/70">
              © {new Date().getFullYear()} Raymond Gray Limited
            </p>
          </footer>
        </div>
      </div>
    </>
  );
}