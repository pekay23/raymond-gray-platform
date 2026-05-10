"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { DisplayHeading, Reveal } from "@/components/public";

export function HeroSection() {
  const { scrollY } = useScroll();
  
  // Parallax effects: Image moves down slowly and fades out as user scrolls
  const y = useTransform(scrollY, [0, 1000], ["0%", "30%"]);
  const opacity = useTransform(scrollY, [0, 800], [1, 0.2]);

  return (
    <section className="rg-hero relative h-screen flex flex-col justify-end overflow-hidden pt-0" data-screen-label="Overview">
      <motion.div 
        className="rg-hero-media absolute inset-0 z-0 origin-top" 
        aria-hidden="true"
        style={{ y, opacity }}
      >
        <Image 
          src="/images/heros/hero-home.webp" 
          alt="Integrated Facility Management" 
          fill 
          priority 
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>

      <div className="relative z-10 px-(--rg-pad-x) pb-[clamp(40px,6vw,80px)]">
        <Reveal variant="line" delay={300}>
          <DisplayHeading as="h1" size="xl" className="leading-[0.86] tracking-[-0.045em] m-0">
            The difference<br />
            is in the <em className="italic font-light">detail</em>.
            <span className="block text-xl font-light text-white/70 tracking-tight mt-4">Building maintenance &amp; facility support.</span>
          </DisplayHeading>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-[clamp(24px,4vw,60px)] items-end">
          <Reveal delay={500}>
            <p className="text-sm md:text-base text-white/85 max-w-[52ch] leading-relaxed">
              One accountable partner. Three coordinated service pillars. One standard of excellence — applied across engineering, workplace operations, and hospitality throughout your entire facility.
            </p>
          </Reveal>
          <Reveal delay={600} className="flex lg:justify-end gap-4">
            <Link href="/services/ifm" className="rg-btn rg-btn-filled">
              <span>Explore IFM</span><span>→</span>
            </Link>
            <Link href="/discovery" className="rg-btn rg-btn-outline">
              <span>Schedule Assessment</span><span>→</span>
            </Link>
          </Reveal>
        </div>
      </div>

      {/* Hero Marquee */}
      <Reveal delay={800}>
        <div className="w-full overflow-hidden border-t border-white/20 border-b mt-10 py-2">
          <div className="flex animate-marquee whitespace-nowrap gap-16 items-center w-max">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-16 items-center">
                <span className="font-display font-light text-[clamp(18px,3vw,32px)] tracking-tight italic-font">Engineered reliability</span>
                <span className="text-rg-accent font-display text-[clamp(12px,2vw,20px)]">●</span>
                <span className="font-display font-light text-[clamp(18px,3vw,32px)] tracking-tight italic italic-font"><em>Workplace experience</em></span>
                <span className="text-rg-accent font-display text-[clamp(12px,2vw,20px)]">●</span>
                <span className="font-display font-light text-[clamp(18px,3vw,32px)] tracking-tight italic-font">Hospitality at scale</span>
                <span className="text-rg-accent font-display text-[clamp(12px,2vw,20px)]">●</span>
                <span className="font-display font-light text-[clamp(18px,3vw,32px)] tracking-tight italic italic-font"><em>BUILD MY HOME FOR ME®</em></span>
                <span className="text-rg-accent font-display text-[clamp(12px,2vw,20px)]">●</span>
                <span className="font-display font-light text-[clamp(18px,3vw,32px)] tracking-tight italic-font">EV &amp; Automotive</span>
                <span className="text-rg-accent font-display text-[clamp(12px,2vw,20px)]">●</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
