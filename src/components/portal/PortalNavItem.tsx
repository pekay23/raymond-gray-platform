"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./portal-config";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface PortalNavItemProps {
  item: NavItem;
  isCollapsed: boolean;
  accentColor: string;
  onClick?: () => void;
}

export function PortalNavItem({ item, isCollapsed, onClick }: PortalNavItemProps) {
  const pathname = usePathname();
  const isActive = item.exact
    ? pathname === item.href
    : pathname?.startsWith(item.href);

  const Icon = item.icon;

  const linkContent = (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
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
    </Link>
  );

  if (isCollapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          {linkContent}
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={8}>
          {item.label}
        </TooltipContent>
      </Tooltip>
    );
  }

  return linkContent;
}
