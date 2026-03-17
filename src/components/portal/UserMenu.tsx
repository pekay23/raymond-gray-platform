"use client";

import { useState, useRef, useEffect } from "react";
import { LogOut, ChevronUp } from "lucide-react";
import { signOut } from "next-auth/react";

interface UserMenuProps {
  name: string;
  role: string;
  accentColor: string;
  isCollapsed: boolean;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function UserMenu({ name, role, accentColor, isCollapsed }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  if (isCollapsed) {
    return (
      <div ref={menuRef} className="relative flex flex-col items-center p-2">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold text-white transition-colors hover:ring-2 hover:ring-zinc-600"
          style={{ backgroundColor: accentColor }}
          title={name}
        >
          {initials}
        </button>

        {isOpen && (
          <div className="absolute bottom-full left-full ml-1 mb-1 w-48 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl py-2 z-50">
            <div className="px-3 py-2 border-b border-zinc-800">
              <p className="text-sm font-medium text-white truncate">{name}</p>
              <p className="text-xs text-zinc-400">{roleLabel}</p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/signin" })}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={menuRef} className="relative p-3">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 w-full rounded-md px-2 py-2 hover:bg-[--color-shell-hover] transition-colors"
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
          style={{ backgroundColor: accentColor }}
        >
          {initials}
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className="text-sm font-medium text-zinc-200 truncate">{name}</p>
          <p className="text-[11px] text-zinc-500">{roleLabel}</p>
        </div>
        <ChevronUp className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute bottom-full left-3 right-3 mb-1 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl py-1 z-50">
          <button
            onClick={() => signOut({ callbackUrl: "/signin" })}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors rounded-md"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
