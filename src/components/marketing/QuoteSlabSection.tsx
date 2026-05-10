import Image from "next/image";
import { Reveal } from "@/components/public";

export function QuoteSlabSection() {
  return (
    <section className="relative overflow-hidden text-white py-(--rg-section-y) px-(--rg-pad-x)" data-screen-label="The Difference">
      <div className="absolute inset-0 z-0 h-full w-full">
        <Image
          src="/images/sections/home/cta-building.webp"
          alt="Modern building entrance at dusk"
          fill
          sizes="100vw"
          className="object-cover brightness-[0.7]"
        />
      </div>
      {/* Layered gradient for readability: solid left edge fading to reveal image on right */}
      <div className="absolute inset-0 bg-linear-to-r from-black/40 via-black/25 to-transparent" />
      {/* Top fade — subtle dark transition from the previous section */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-linear-to-b from-black/40 to-transparent z-1 pointer-events-none" />
      <div className="relative z-10">
        <Reveal>
          <blockquote className="font-display font-light text-[clamp(32px,5.6vw,88px)] leading-[1.06] tracking-tight m-0 max-w-[18ch] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
            UK-standard <em>discipline</em> in Ghana. International best practice with deep local expertise.
          </blockquote>
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/65 mt-12 block">— Operating principle, est. 2019</span>
        </Reveal>
      </div>
      {/* Bottom fade — smooth dark transition into the next section */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-[#0a0a0a] to-transparent z-1 pointer-events-none" />
    </section>
  );
}
