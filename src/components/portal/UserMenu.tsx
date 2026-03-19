"use client";
import { LucideIcon } from "lucide-react";

import { useState, useRef, useEffect } from "react";
import { LogOut, Settings, ChevronUp, Globe, Sun, Moon, Monitor } from "lucide-react";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";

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
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function UserMenu({ name, role, isCollapsed, websiteLink, settingsPath }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleTheme = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  const getThemeIcon = () => {
    if (theme === "light") return <Sun className="w-4 h-4 opacity-70" />;
    if (theme === "dark") return <Moon className="w-4 h-4 opacity-70" />;
    return <Monitor className="w-4 h-4 opacity-70" />;
  };

  const getThemeLabel = () => {
    if (theme === "light") return "Light Mode";
    if (theme === "dark") return "Dark Mode";
    return "System Theme";
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const initials = getInitials(name || "U");
  const roleLabel = role?.charAt(0) + role?.slice(1).toLowerCase();

  return (
    <div ref={menuRef} className="relative p-3">
      {/* Profile Tab / Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-3 w-full rounded-lg px-2 py-2.5 transition-all duration-200 
          ${isOpen 
            ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm" 
            : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
          }
        `}
      >
        <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-[11px] font-bold text-primary-foreground shrink-0 shadow-sm">
          {initials}
        </div>
        {!isCollapsed && (
          <div className="flex-1 text-left min-w-0">
            <p className="text-xs font-semibold truncate leading-tight">{name}</p>
            <p className="text-[10px] opacity-70 truncate font-medium">{roleLabel}</p>
          </div>
        )}
        {!isCollapsed && (
          <ChevronUp 
            className={`w-3.5 h-3.5 opacity-50 transition-transform duration-200 ${isOpen ? "" : "rotate-180"}`} 
          />
        )}
      </button>

      {/* Menu Dropup */}
      {isOpen && (
        <div 
          className={`absolute bottom-full mb-2 bg-popover border border-border rounded-xl shadow-xl py-1.5 z-50 overflow-hidden
            ${isCollapsed ? "left-full ml-2 w-48" : "left-3 right-3"}
          `}
        >
          <div className="px-3 py-2 border-b border-border mb-1">
            <p className="text-xs font-bold text-foreground">Account</p>
          </div>
          
          <button
            onClick={() => {
              setIsOpen(false);
              window.location.href = settingsPath;
            }}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-[13px] text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <Settings className="w-4 h-4 opacity-70" />
            Settings
          </button>
          

          
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-[13px] text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            {getThemeIcon()}
            {getThemeLabel()}
          </button>
          
          {websiteLink && (
            <a
              href={websiteLink.href}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-[13px] text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              <Globe className="w-4 h-4 opacity-70" />
              {websiteLink.label}
            </a>
          )}
          
          <div className="h-px bg-border my-1.5" />
          
          <button
            onClick={() => signOut({ callbackUrl: "/signin" })}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-[13px] text-destructive hover:bg-destructive/10 transition-colors font-medium"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
