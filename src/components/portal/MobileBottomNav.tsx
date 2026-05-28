"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import type { NavItem, PortalConfig } from "./portal-config";
import { cn } from "@/lib/utils";

interface MobileBottomNavProps {
  config: PortalConfig;
  onMenuClick: () => void;
}

/**
 * Thumb-zone navigation for mobile/tablet (<lg). Surfaces the first four
 * primary destinations plus a "More" trigger that opens the full drawer,
 * so users never have to reach the top-left hamburger for common moves.
 * Hidden on desktop, where the persistent sidebar takes over.
 */
export function MobileBottomNav({ config, onMenuClick }: MobileBottomNavProps) {
  const pathname = usePathname();
  const items: NavItem[] = config.navSections.flatMap((section) => section.items).slice(0, 4);

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <nav
      className="rg-bottom-nav fixed inset-x-0 bottom-0 z-40 flex items-stretch border-t border-sidebar-border bg-sidebar/95 supports-backdrop-filter:bg-sidebar/80 supports-backdrop-filter:backdrop-blur lg:hidden"
      aria-label={`${config.portalName} primary navigation`}
    >
      {items.map((item) => {
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-12 flex-1 flex-col items-center justify-center gap-1 px-1 py-2 mx-1 my-1 rounded-2xl text-[10px] font-medium leading-tight transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
            )}
          >
            <item.icon className="size-5 shrink-0" />
            <span className="max-w-full truncate">{item.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        onClick={onMenuClick}
        className="flex min-h-12 flex-1 flex-col items-center justify-center gap-1 px-1 py-2 mx-1 my-1 rounded-2xl text-[10px] font-medium leading-tight text-sidebar-foreground/60 transition-colors hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
        aria-label="Open full menu"
      >
        <Menu className="size-5 shrink-0" />
        <span>More</span>
      </button>
    </nav>
  );
}
