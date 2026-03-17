"use client";

import { Menu } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";

interface PortalHeaderProps {
  onMenuClick: () => void;
  userName: string;
  accentColor: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function PortalHeader({ onMenuClick, userName, accentColor }: PortalHeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-[--color-content-border] flex items-center justify-between px-4 lg:px-6">
      {/* Left: Mobile menu + Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 -ml-1.5 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Breadcrumbs />
      </div>

      {/* Right: User avatar */}
      <div className="flex items-center gap-3">
        <span className="hidden sm:block text-sm text-[--color-content-muted]">{userName}</span>
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white"
          style={{ backgroundColor: accentColor }}
        >
          {getInitials(userName || "U")}
        </div>
      </div>
    </header>
  );
}
