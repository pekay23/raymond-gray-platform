"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { PortalConfig } from "./portal-config";
import { PortalNavItem } from "./PortalNavItem";
import { UserMenu } from "./UserMenu";
import { TooltipProvider } from "@/components/ui/tooltip";

interface PortalSidebarProps {
  config: PortalConfig;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onMobileClose?: () => void;
  userName: string;
  userRole: string;
}

export function PortalSidebar({
  config,
  isCollapsed,
  onToggleCollapse,
  onMobileClose,
  userName,
  userRole,
}: PortalSidebarProps) {
  const handleNavClick = () => {
    onMobileClose?.();
  };

  return (
    <TooltipProvider delayDuration={100}>
      <div className="flex flex-col h-full bg-sidebar">
        <div className={`h-16 flex items-center border-b border-border ${isCollapsed ? "justify-center px-3" : "justify-between px-4"}`}>
          {!isCollapsed && (
            <Link href={config.dashboardPath} className="portal-wordmark" onClick={handleNavClick}>
              <span>Raymond</span>
              <em>Gray</em>
            </Link>
          )}
          <button
            onClick={() => {
              onToggleCollapse();
              onMobileClose?.();
            }}
            className="p-1.5 rounded-lg text-sidebar-foreground/30 hover:text-primary hover:bg-primary/10 transition-colors"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {!isCollapsed && (
          <div className="portal-sidebar-visual" aria-hidden="true">
            <div className="portal-sidebar-photo" />
            <div className="portal-sidebar-caption">
              <span>{config.portalIndex}</span>
              <p>{config.portalKicker}</p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className={`flex-1 overflow-y-auto no-scrollbar py-2 ${isCollapsed ? "px-2" : "px-3"}`}>
          {config.navSections.map((section, i) => (
            <div key={i} className={i > 0 ? "mt-8" : ""}>
              {section.label && !isCollapsed && (
                <p className="px-3 mb-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-sidebar-foreground/40">
                  {section.label}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => (
                  <PortalNavItem
                    key={item.href}
                    item={item}
                    isCollapsed={isCollapsed}
                    accentColor={config.accentColor}
                    onClick={handleNavClick}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer / Profile Section */}
        <div className="mt-auto border-t border-border">
          <UserMenu
            name={userName}
            role={userRole}
            isCollapsed={isCollapsed}
            websiteLink={config.websiteLink}
            settingsPath={config.settingsPath}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}
