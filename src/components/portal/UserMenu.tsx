"use client";

import React, { useState, useEffect } from "react";
import { LucideIcon } from "lucide-react";
import { LogOut, Settings, Globe } from "lucide-react";
import { signOutAction } from "@/server/actions/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ChevronUp } from "lucide-react";

interface UserMenuProps {
  name: string;
  role: string;
  isCollapsed: boolean;
  websiteLink?: {
    label: string;
    href: string;
    icon: LucideIcon;
  };
  settingsPath: string;
  displayId?: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function UserMenu({ name, role, isCollapsed, websiteLink, settingsPath, displayId }: UserMenuProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  if (!mounted) {
    return (
      <div className={isCollapsed ? "p-2 flex justify-center" : "p-3"}>
        <div className="flex items-center gap-3 w-full rounded-lg px-2 py-2.5 opacity-0">
          <div className="w-8 h-8 rounded-md bg-muted animate-pulse shrink-0" />
          {!isCollapsed && <div className="flex-1 h-3 bg-muted animate-pulse rounded" />}
        </div>
      </div>
    );
  }

  const initials = getInitials(name || "U");
  const roleLabel = role?.charAt(0) + role?.slice(1).toLowerCase();

  const trigger = (
    <button
      className={`flex items-center rounded-lg transition-all duration-200 text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground data-[state=open]:shadow-sm outline-none ${
        isCollapsed ? "justify-center w-10 h-10" : "gap-3 px-2 py-2.5 w-full"
      }`}
    >
      <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-[11px] font-bold text-primary-foreground shrink-0 shadow-sm">
        {initials}
      </div>
      {!isCollapsed && (
        <div className="flex-1 text-left min-w-0">
          <p className="truncate text-xs font-bold leading-tight">{name}</p>
          <p className="text-[10px] opacity-70 truncate font-medium">
            {roleLabel}{displayId ? ` • ${displayId}` : ""}
          </p>
        </div>
      )}
      {!isCollapsed && (
        <ChevronUp className="w-3.5 h-3.5 opacity-50 shrink-0" />
      )}
    </button>
  );

  return (
    <div className={isCollapsed ? "p-2 flex justify-center" : "p-3"}>
      <DropdownMenu>
        {isCollapsed ? (
          <Tooltip>
            {/* 
                Radix best practice: To avoid nesting triggers, wrap the DropdownMenuTrigger content 
                directly inside the TooltipTrigger, keeping both as part of the same base element.
            */}
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                {trigger}
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>
              {name}
            </TooltipContent>
          </Tooltip>
        ) : (
          <DropdownMenuTrigger asChild>
            {trigger}
          </DropdownMenuTrigger>
        )}
        
        <DropdownMenuContent
          side={isCollapsed ? "right" : "top"}
          align={isCollapsed ? "end" : "start"}
          sideOffset={8}
          className="w-48 rounded-xl z-100"
        >
          <DropdownMenuLabel>Account</DropdownMenuLabel>
          {displayId && (
            <div className="px-2 pb-1.5 text-[10px] font-mono text-muted-foreground truncate">
              ID: {displayId}
            </div>
          )}
          <DropdownMenuItem onClick={() => { window.location.href = settingsPath; }}>
            <Settings className="w-4 h-4 opacity-70" />
            Settings
          </DropdownMenuItem>
          {websiteLink && (
            <DropdownMenuItem onClick={() => { window.location.href = websiteLink.href; }}>
              <Globe className="w-4 h-4 opacity-70" />
              {websiteLink.label}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => signOutAction()}>
            <LogOut className="w-4 h-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
