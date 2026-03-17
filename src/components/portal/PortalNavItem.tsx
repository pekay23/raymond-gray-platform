"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./portal-config";

interface PortalNavItemProps {
  item: NavItem;
  isCollapsed: boolean;
  accentColor: string;
  onClick?: () => void;
}

export function PortalNavItem({ item, isCollapsed, accentColor, onClick }: PortalNavItemProps) {
  const pathname = usePathname();
  const isActive = item.exact
    ? pathname === item.href
    : pathname?.startsWith(item.href);

  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={`group relative flex items-center gap-3 rounded-md transition-all duration-150
        ${isActive
          ? "bg-[--color-shell-active] text-white"
          : "text-[--color-shell-muted] hover:bg-[--color-shell-hover] hover:text-zinc-100"
        }
        ${isCollapsed ? "justify-center p-2.5" : "px-3 py-2"}
      `}
      style={isActive ? { borderLeft: `2px solid ${accentColor}` } : { borderLeft: "2px solid transparent" }}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {!isCollapsed && (
        <span className="text-[13px] font-medium whitespace-nowrap">{item.label}</span>
      )}
      {isCollapsed && (
        <span className="absolute left-full ml-2 px-2 py-1 rounded-md bg-zinc-800 text-zinc-100 text-xs font-medium whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50">
          {item.label}
        </span>
      )}
    </Link>
  );
}
