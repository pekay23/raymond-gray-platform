"use client";

import Image from "next/image";
import { DisplayHeading, Reveal, SectionShell, FinalCtaSection } from "@/components/public";


export default function PortfolioPage() {
  // Load all 38 images from gallery folder
  const images = Array.from({ length: 38 }, (_, i) => `/images/gallery/i${i + 1}.webp`);

  return (
    <main id="main-content" className="rg-public relative">
      {/* Hero Section */}
      <section className="rg-page-hero min-h-[50svh]! lg:min-h-[60svh]! bg-rg-invert-bg text-white">
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/heros/hero-portfolio.webp" 
            alt="Portfolio" 
            fill 
            priority 
            sizes="100vw"
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-linear-to-b from-black/40 to-rg-invert-bg" />
        </div>
        <div className="relative z-10">
          <Reveal variant="line" delay={300}>
            <DisplayHeading as="h1" size="xl" className="text-white!">
              Project <em>Portfolio</em>.
            </DisplayHeading>
          </Reveal>
          <div className="rg-page-hero-bottom">
            <Reveal delay={500}>
              <p className="rg-lede text-white/80 max-w-2xl">
                A visual record of our structural execution, interior finishing standards, 
                and specialist craftsmanship across active and completed sites in Ghana.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Massive Continuous Masonry Gallery */}
      <SectionShell className="pt-24 pb-40 bg-rg-bg" data-screen-label="Gallery">
        <div className="max-w-(--rg-max-width) mx-auto px-(--rg-pad-x)">
          <Reveal>
            <div className="mb-16">
              <span className="font-mono text-rg-accent text-[12px] uppercase tracking-widest border-l border-rg-accent pl-4 block">Verified Site Execution</span>
            </div>
          </Reveal>

          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {images.map((src, index) => (
              <Reveal key={src} delay={(index % 5) * 50} variant="fade" className="break-inside-avoid">
                <div className="group relative overflow-hidden bg-neutral-100 border border-rg-line-soft">
                  {/* `next/image` doesn't support CSS columns masonry layout — native <img> preserves intrinsic ratios */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`Raymond Gray project â€” construction, finishing, and specialist craftsmanship example ${index + 1} of 38`}
                    loading={index < 8 ? "eager" : "lazy"}
className="w-full h-auto object-cover block transition-all duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </SectionShell>

      <FinalCtaSection 
        title={<>Letâ€™s Build <em>Something</em> Exceptional.</>}
        label="â€” Start Your Journey"
      />
    </main>
  );
}
