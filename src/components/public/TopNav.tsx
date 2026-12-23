"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { OverlayMenu } from "./OverlayMenu";

const SOLID_NAV_SCROLL_Y = 12;

export const TopNav: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [currentSection, setCurrentSection] = useState("");
  const pathname = usePathname();
  const isAdvertisementPage = pathname === "/" || pathname === "/services";
  const isLegalPage = pathname === '/privacy' || pathname === '/terms';

  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    setIsScrolled(scrollY > SOLID_NAV_SCROLL_Y);

    // Hide when footer is in view
    const footer = document.querySelector(".rg-foot");
    if (footer) {
      const footerRect = footer.getBoundingClientRect();
      setIsHidden(footerRect.top < window.innerHeight * 0.5);
    }

    // Section tracking
    const sections = Array.from(document.querySelectorAll("[data-screen-label]"));
    let activeSection = "";
    for (let i = sections.length - 1; i >= 0; i--) {
      const rect = sections[i].getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.4) {
        activeSection = sections[i].getAttribute("data-screen-label") || "";
        break;
      }
    }
    setCurrentSection(activeSection);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    // Move the initial call out of the synchronous render cycle
    const timeoutId = setTimeout(() => handleScroll(), 0);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(timeoutId);
    };
  }, [handleScroll]);

  return (
    <>
      <div
        aria-hidden="true"
        className="rg-safe-fill md:hidden"
        data-scrolled={isScrolled}
        data-legal={isLegalPage}
        data-menu-open={isMenuOpen}
      />

      <header
        className="rg-public rg-public-topnav"
        data-scrolled={isScrolled}
        data-menu-open={isMenuOpen}
        data-legal={isLegalPage}
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: isScrolled ? 'calc(12px + env(safe-area-inset-top, 0px))' : 'calc(20px + env(safe-area-inset-top, 0px))',
          paddingBottom: isScrolled ? '12px' : '20px',
          paddingLeft: 'var(--rg-pad-x)',
          paddingRight: 'var(--rg-pad-x)',
          marginTop: 0,
          transition: 'all 500ms cubic-bezier(0.16, 1, 0.3, 1)',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          color: isMenuOpen ? '#ffffff' : ((isScrolled || isLegalPage) ? 'var(--rg-ink)' : '#ffffff'),
          pointerEvents: 'none' as const,
          transform: isHidden ? 'translateY(-100%)' : 'translateY(0)',
          opacity: isHidden ? 0 : 1,
        }}
      >
        <Link
          href="/"
          className={isScrolled ? "hidden md:flex" : "flex"}
          style={{
            pointerEvents: 'auto',
            opacity: 1,
            transition: 'color 400ms',
            alignItems: 'center',
          }}
        >
          {isMenuOpen ? (
            <div className="flex items-center" style={{ height: isScrolled ? '38px' : '44px', overflow: 'visible' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src="/images/logos/Raymondgraylogo169WhiteNoBG.png" 
                alt="Raymond Gray" 
                className="object-contain transition-all duration-500 ease-out"
                style={{
                  height: '100%',
                  width: 'auto',
                  transformOrigin: 'left center',
                }}
              />
            </div>
          ) : (
            <div className="flex items-center" style={{ height: isScrolled ? '38px' : '44px', overflow: 'visible' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={isScrolled || isLegalPage ? "/images/logos/RaymondgraylogoNoBG.png" : "/images/logos/Raymondgraylogo169WhiteNoBG.png"}
                alt="Raymond Gray" 
                className="object-contain transition-all duration-500 ease-out"
                style={{
                  height: '100%',
                  width: 'auto',
                  transformOrigin: 'left center',
                }}
              />
            </div>
          )}
        </Link>

        {isAdvertisementPage && !isMenuOpen && (
          <nav aria-label="Primary services" className="hidden xl:flex items-center gap-6 2xl:gap-8" style={{ pointerEvents: 'auto', marginLeft: 'auto', marginRight: '40px', fontSize: '12px', fontWeight: 500 }}>
            <a href="https://vehicleservices.raymond-gray.org/" className="hover:underline underline-offset-4">Vehicle Repairs</a>
            <Link href="/#engineering" className="hover:underline underline-offset-4">Engineering</Link>
            <Link href="/services/engineering" className="hover:underline underline-offset-4">Technical Services</Link>
            <Link href="/#divisions-heading" className="hover:underline underline-offset-4">Divisions</Link>
          </nav>
        )}

        {/* Section Title — handoff: mono 10px, tracking 0.15em, accent color — Hidden on mobile to prevent wordmark collision */}
        <div
          className={isAdvertisementPage ? "hidden" : "hidden md:block"}
          style={{
            position: 'absolute',
            left: '50%',
            transform: `translateX(-50%) translateY(${isScrolled && currentSection ? '0' : '10px'})`,
            fontFamily: 'var(--rg-mono)',
            fontSize: '10px',
            letterSpacing: '0.15em',
            textTransform: 'uppercase' as const,
            color: 'var(--rg-accent-deep)',
            opacity: isScrolled && currentSection ? 1 : 0,
            transition: 'all 400ms cubic-bezier(0.16, 1, 0.3, 1)',
            pointerEvents: 'none' as const,
          }}
        >
          {currentSection}
        </div>

        <div className={`rg-nav-actions ${isAdvertisementPage ? "ml-auto xl:ml-0" : ""}`} style={{ display: 'flex', alignItems: 'center', gap: '32px', marginLeft: isAdvertisementPage ? undefined : 'auto', pointerEvents: 'auto' }}>
          {/* Portal login link - visible on desktop, hidden on mobile (handled by Tailwind) */}
          <Link
            href="/signin"
            className="rg-nav-login inline-block"
            style={{
              color: 'inherit',
              fontFamily: 'var(--rg-mono)',
              fontSize: '11px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontWeight: 500,
              transition: 'color 400ms',
            }}
          >
            Portal
          </Link>

          {/* Menu button — handoff: mono 11px, tracking 0.12em, gap 12px */}
          <button
            onClick={() => setIsMenuOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontFamily: 'var(--rg-mono)',
              fontSize: '11px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase' as const,
              fontWeight: 500,
              transition: 'color 400ms',
              pointerEvents: 'auto',
              visibility: isMenuOpen ? 'hidden' : 'visible',
            }}
            aria-label="Open Menu"
          >
            <span className="hidden md:inline">Menu</span>
            <div className="relative w-7 h-3">
              <span className="absolute top-[2px] right-0 w-full h-px bg-current" />
              <span className="absolute bottom-[2px] right-0 w-3/4 h-px bg-current" />
            </div>
          </button>
        </div>
      </header>

      <OverlayMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
};
