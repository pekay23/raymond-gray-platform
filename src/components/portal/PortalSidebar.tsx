"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import type { PortalConfig } from "./portal-config";
import { PortalNavItem } from "./PortalNavItem";
import { UserMenu } from "./UserMenu";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";

interface PortalSidebarProps {
  config: PortalConfig;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onMobileClose?: () => void;
  userName: string;
  userRole: string;
  displayId?: string;
}

export function PortalSidebar({
  config,
  isCollapsed,
  onToggleCollapse,
  onMobileClose,
  userName,
  userRole,
  displayId,
}: PortalSidebarProps) {
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    config.navSections.forEach(section => {
      if (section.label && section.label !== "Overview") {
        initial[section.label] = true;
      }
    });
    return initial;
  });

  const handleNavClick = () => {
    onMobileClose?.();
  };

  const toggleSection = (label: string) => {
    setCollapsedSections(prev => ({
      ...prev,
      [label]: !prev[label]
    }));
  };

  const QuickActionIcon = config.quickAction?.icon;

  return (
    <TooltipProvider delayDuration={100}>
      <div className="flex flex-col h-full bg-sidebar">
        <div className={`min-h-16 flex border-b border-sidebar-border ${isCollapsed ? "flex-col items-center justify-center gap-3 py-3" : "items-center pr-4"}`}>
          {isCollapsed ? (
            <>
              <Link href={config.dashboardPath} onClick={handleNavClick} className="shrink-0">
                <Image
                  src="/images/logos/RaymondgraylogoNoTextNoBG.png"
                  alt="RG"
                  width={516}
                  height={504}
                  priority
                  className="object-contain dark:hidden block"
                  style={{
                    width: '40px',
                    height: '40px',
                    padding: '4px',
                  }}
                />
                <Image
                  src="/images/logos/RaymondgraylogoNoTextNoBG.png"
                  alt="RG"
                  width={516}
                  height={504}
                  priority
                  className="object-contain hidden dark:block brightness-0 invert"
                  style={{
                    width: '40px',
                    height: '40px',
                    padding: '4px',
                  }}
                />
              </Link>
            </>
          ) : (
            <>
              <Link href={config.dashboardPath} className="min-w-0 shrink-0 mr-8 pl-5" onClick={handleNavClick}>
                <div className="flex items-center" style={{ height: '28px', width: '120px', overflow: 'visible' }}>
                  <Image
                    src="/images/logos/RaymondgraylogoNoBG.png"
                    alt="Raymond Gray"
                    width={1224}
                    height={357}
                    priority
                    className="object-contain transition-opacity duration-300 dark:hidden block"
                    style={{
                      height: '100%',
                      width: 'auto',
                      transform: 'scale(1.8)',
                      transformOrigin: 'left center',
                      padding: '3px 0',
                    }}
                  />
                  <Image
                    src="/images/logos/Raymondgraylogo169WhiteNoBG.png"
                    alt="Raymond Gray"
                    width={1240}
                    height={389}
                    priority
                    className="object-contain transition-opacity duration-300 hidden dark:block"
                    style={{
                      height: '100%',
                      width: 'auto',
                      transform: 'scale(1.8)',
                      transformOrigin: 'left center',
                      padding: '3px 0',
                    }}
                  />
                </div>
              </Link>
            </>
          )}

          {/* Chevron toggle button — always a chevron arrow, never a close icon */}
          <button
            onClick={() => {
              onToggleCollapse();
              onMobileClose?.();
            }}
            className={`p-1.5 rounded-lg text-sidebar-foreground/30 hover:text-primary hover:bg-primary/10 transition-colors ${isCollapsed ? 'mt-2' : 'ml-auto'}`}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
          </button>
        </div>

        {!isCollapsed && config.quickAction && (
          <div className="border-b border-sidebar-border p-3">
            <Button asChild variant="outline" className="h-10 w-full justify-start gap-2 bg-sidebar">
              <Link href={config.quickAction.href} onClick={handleNavClick}>
                {QuickActionIcon && <QuickActionIcon className="size-4" />}
                {config.quickAction.label}
              </Link>
            </Button>
          </div>
        )}

        {/* Navigation */}
        <nav className={`flex-1 overflow-y-auto no-scrollbar py-3 ${isCollapsed ? "px-2" : "px-3"}`} aria-label={`${config.portalName} navigation`}>
          {config.navSections.map((section, i) => (
            <div key={i} className={i > 0 ? "mt-5" : ""}>
              {section.label && !isCollapsed && (
                section.label === "Overview" ? (
                  <div className="w-full flex items-center justify-between px-3 mb-2">
                    <span className="text-[10px] font-medium uppercase text-sidebar-foreground/50">{section.label}</span>
                  </div>
                ) : (
                  <button 
                    onClick={() => toggleSection(section.label!)}
                    className="w-full flex items-center justify-between px-3 mb-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
                  >
                    <span className="text-[10px] font-medium uppercase text-sidebar-foreground/50 group-hover:text-sidebar-foreground transition-colors">{section.label}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-sidebar-foreground/30 group-hover:text-sidebar-foreground transition-all duration-200 ${collapsedSections[section.label!] ? "-rotate-90" : ""}`} />
                  </button>
                )
              )}
              {section.label && isCollapsed && i > 0 && (
                <div className="mx-auto my-3 h-px w-8 bg-sidebar-border" aria-hidden="true" />
              )}
              {(!section.label || !collapsedSections[section.label] || isCollapsed) && (
                <div className="space-y-0.5">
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
              )}
            </div>
          ))}
        </nav>

        {/* Footer / Profile Section */}
        <div className="mt-auto border-t border-sidebar-border">
          <UserMenu
            name={userName}
            role={userRole}
            isCollapsed={isCollapsed}
            websiteLink={config.websiteLink}
            settingsPath={config.settingsPath}
            displayId={displayId}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}