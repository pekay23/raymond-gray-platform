"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./portal-config";

interface PortalNavItemProps {
  item: NavItem;
  isCollapsed: boolean;
  accentColor: string; // Kept for interface compatibility but theme uses global vars
  onClick?: () => void;
}

export function PortalNavItem({ item, isCollapsed, onClick }: PortalNavItemProps) {
  const pathname = usePathname();
  const isActive = item.exact
    ? pathname === item.href
    : pathname?.startsWith(item.href);

  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={`group relative flex items-center gap-3 rounded-lg transition-all duration-200 font-medium
        ${isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
          : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
        }
        ${isCollapsed ? "justify-center p-2.5" : "px-3 py-2"}
      `}
    >
      <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${isActive ? "text-primary" : "opacity-70 group-hover:opacity-100"}`} />
      {!isCollapsed && (
        <span className="text-[13px] whitespace-nowrap">{item.label}</span>
      )}
      
      {/* Active Indicator Bar */}
      {isActive && !isCollapsed && (
        <div className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full" />
      )}

      {/* Tooltip for collapsed state */}
      {isCollapsed && (
        <span className="absolute left-full ml-3 px-2.5 py-1.5 rounded-lg bg-popover text-popover-foreground text-xs font-semibold shadow-xl border border-border opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-200 translate-x-[-4px] group-hover:translate-x-0 z-50">
          {item.label}
        </span>
      )}
    </Link>
  );
}
