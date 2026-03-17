"use client";

import Link from "next/link";
import Image from "next/image";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { PortalConfig } from "./portal-config";
import { PortalNavItem } from "./PortalNavItem";
import { UserMenu } from "./UserMenu";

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
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`p-4 border-b border-[--color-shell-border] ${isCollapsed ? "px-3" : ""}`}>
        <Link href={config.dashboardPath} className="block" onClick={handleNavClick}>
          <div className={`relative w-full transition-all duration-200 ${isCollapsed ? "h-8" : "h-12"}`}>
            <Image
              src="/raymond-gray-logo1.svg"
              alt="Raymond Gray"
              fill
              className="object-contain"
              priority
            />
          </div>
        </Link>
        {!isCollapsed && (
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-500">
            {config.portalName}
          </p>
        )}
      </div>

      {/* Quick Action */}
      {config.quickAction && (
        <div className={`px-3 pt-3 ${isCollapsed ? "px-2" : ""}`}>
          <Link
            href={config.quickAction.href}
            onClick={handleNavClick}
            className={`flex items-center gap-2 rounded-md font-medium transition-colors duration-150 text-sm
              ${isCollapsed
                ? "justify-center p-2.5 text-white hover:bg-[--color-shell-hover]"
                : "px-3 py-2 text-white hover:opacity-90"
              }
            `}
            style={!isCollapsed ? { backgroundColor: config.accentColor } : undefined}
            title={isCollapsed ? config.quickAction.label : undefined}
          >
            <config.quickAction.icon className="w-4 h-4" />
            {!isCollapsed && config.quickAction.label}
          </Link>
        </div>
      )}

      {/* Navigation */}
      <nav className={`flex-1 overflow-y-auto no-scrollbar py-3 ${isCollapsed ? "px-2" : "px-3"}`}>
        {config.navSections.map((section, i) => (
          <div key={i} className={i > 0 ? "mt-6" : ""}>
            {section.label && !isCollapsed && (
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
                {section.label}
              </p>
            )}
            {i > 0 && isCollapsed && (
              <div className="h-px bg-[--color-shell-border] mx-1 mb-2" />
            )}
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
          </div>
        ))}

        {/* Website link */}
        <div className="mt-6 pt-4 border-t border-[--color-shell-border]">
          <PortalNavItem
            item={config.websiteLink}
            isCollapsed={isCollapsed}
            accentColor={config.accentColor}
            onClick={handleNavClick}
          />
        </div>
      </nav>

      {/* Collapse toggle — desktop only */}
      <div className="hidden lg:block px-3 py-2 border-t border-[--color-shell-border]">
        <button
          onClick={onToggleCollapse}
          className={`flex items-center gap-3 w-full rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-[--color-shell-hover] transition-colors duration-150
            ${isCollapsed ? "justify-center p-2.5" : "px-3 py-2"}
          `}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <>
              <PanelLeftClose className="w-4 h-4" />
              <span className="text-[13px]">Collapse</span>
            </>
          )}
        </button>
      </div>

      {/* User menu */}
      <div className="border-t border-[--color-shell-border]">
        <UserMenu
          name={userName}
          role={userRole}
          accentColor={config.accentColor}
          isCollapsed={isCollapsed}
        />
      </div>
    </div>
  );
}
