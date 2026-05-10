"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "@/components/public";

export function FoundationsSection() {
  const containerRef = useRef<HTMLElement>(null);
  
  // Tie animation to the section entering/leaving the viewport
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  // Smooth cinematic parallax: significantly reduced zoom to avoid the 'zoomed in' look
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);

  return (
    <section 
      ref={containerRef}
      style={{ position: "relative" }}
      className="relative w-full py-[clamp(100px,12vw,160px)] overflow-hidden flex items-center justify-center" 
      data-screen-label="Foundations"
    >
      {/* Full Background Image with Reveal and Parallax */}
      <div className="absolute inset-0 z-0 origin-center pointer-events-none">
        <motion.div style={{ scale, y }} className="relative w-full h-full">
          <Image
            src="/images/sections/home/foundations.webp"
            alt="Senior engineer surveying Accra skyline at golden hour"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_30%]"
          />
        </motion.div>
      </div>

      {/* Dark gradient overlay to guarantee text legibility */}
      <div className="absolute inset-0 bg-linear-to-b from-black/60 via-black/40 to-black/70 z-10" />

      {/* Text Content */}
      <div className="relative z-20 px-(--rg-pad-x) w-full max-w-(--rg-max-w) mx-auto">
        <div className="max-w-4xl">
          <Reveal delay={200} variant="fade">
            <p className="text-[clamp(24px,3vw,40px)] font-light leading-tight text-white tracking-tight drop-shadow-lg">
              Raymond Gray was founded on a powerful principle: property owners and
              developers in Ghana deserve the same uncompromising standards found in
              the world&rsquo;s most demanding markets. With <em className="not-italic text-emerald-400 font-medium drop-shadow-[0_2px_12px_rgba(52,211,153,0.4)] bg-black/80 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 whitespace-nowrap">UK-trained engineers</em>{" "}
              and finishing specialists, we bring disciplined, proactive delivery to
              every site.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
