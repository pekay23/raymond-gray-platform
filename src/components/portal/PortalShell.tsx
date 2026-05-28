"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { type PortalType, getPortalConfig } from "./portal-config";
import { PortalSidebar } from "./PortalSidebar";
import { PortalHeader } from "./PortalHeader";
import { MobileSheet } from "./MobileSheet";
import { MobileBottomNav } from "./MobileBottomNav";
import { EdgeSwipeBack } from "./EdgeSwipeBack";

import { LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PortalShellProps {
  portalType: PortalType;
  children: React.ReactNode;
  userId: string;
  userName: string;
  userRole: string;
  isImpersonating?: boolean;
  staffDepartment?: string | null;
  displayId?: string;
}

export function PortalShell({ portalType, children, userId, userName, userRole, isImpersonating, staffDepartment, displayId }: PortalShellProps) {
  const config = getPortalConfig(portalType, staffDepartment);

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
            displayId={displayId}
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
            displayId={displayId}
          />
        </MobileSheet>

        {/* Main Content Area — only <main> scrolls, header stays sticky at viewport top */}
        <div className={`flex flex-1 min-w-0 flex-col h-screen transition-[margin-left] duration-200 ease-out ${isCollapsed ? "lg:ml-16" : "lg:ml-[17rem]"}`}>
          <PortalHeader
            onMenuClick={() => setIsMobileOpen(true)}
            config={config}
            isImpersonating={isImpersonating}
            userName={userName}
          />
          <main id="main-content" className="flex-1 overflow-y-auto overflow-x-clip no-scrollbar p-4 pb-24 lg:px-6 lg:py-8 lg:pb-8">
            {children}
          </main>

          {/* Subtle footer inside portal — hidden on mobile where the bottom nav owns the bottom edge */}
          <footer className="hidden border-t border-border/60 p-5 text-center lg:block">
            <p className="text-[11px] font-medium uppercase text-muted-foreground/70">
              © {new Date().getFullYear()} Raymond Gray Limited
            </p>
          </footer>
        </div>

        {/* Thumb-zone navigation (mobile/tablet only) */}
        <MobileBottomNav config={config} onMenuClick={() => setIsMobileOpen(true)} />

        {/* Left-edge swipe-to-go-back (touch / PWA) */}
        <EdgeSwipeBack />
      </div>
    </>
  );
}