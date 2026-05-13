"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface OverlayMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_LINKS = [
  { href: "/", label: "Home", num: "01" },
  { href: "/services", label: "Services", num: "02" },
  { href: "/about", label: "About", num: "03" },
  { href: "/updates", label: "Updates", num: "04" },
  { href: "/contact", label: "Contact", num: "05" },
];

export const OverlayMenu: React.FC<OverlayMenuProps> = ({ isOpen, onClose }) => {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <div
      ref={overlayRef}
      className={cn(
        "rg-overlay rg-public",
        isOpen && "is-open"
      )}
      aria-hidden={!isOpen}
    >
      {/* Header — matches handoff .overlay-head */}
      <div className="rg-overlay-head">
        <div className="rg-wordmark" style={{ color: 'white' }}>
          RAYMOND <span>GRAY</span>
        </div>
        <button
          onClick={onClose}
          className="rg-overlay-close"
          aria-label="Close Menu"
        >
          <span>Close</span>
          <div className="rg-x" />
        </button>
      </div>

      {/* Body — matches handoff .overlay-body (2fr 1fr grid) */}
      <div className="rg-overlay-body">
        <nav className="rg-overlay-nav">
          <ol>
            {NAV_LINKS.map((link, i) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onClose}
                  style={{ "--d": `${i * 80}ms` } as React.CSSProperties}
                >
                  <span className="idx">{link.num}</span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <aside className="rg-overlay-side hidden lg:flex">
          <div className="space-y-12">
            <div>
              <p className="rg-label">Inquiries</p>
              <a href="mailto:hello@raymond-gray.org">hello@raymond-gray.org</a>
            </div>
            <div>
              <p className="rg-label">Direct Line</p>
              <a href="tel:+233551010108">+233 551 010 108</a>
            </div>
            <div>
              <p className="rg-label">Headquarters — Accra</p>
              <p>Accra, Ghana</p>
            </div>
          </div>

          <div className="space-y-4">
            <p className="rg-label">Social</p>
            <div className="flex gap-6">
              <a href="#">LinkedIn</a>
              <a href="#">Instagram</a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
