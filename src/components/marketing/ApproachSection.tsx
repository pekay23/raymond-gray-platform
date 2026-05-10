import Image from "next/image";
import Link from "next/link";
import { SectionShell, DisplayHeading, Reveal } from "@/components/public";

const pillars = [
  {
    eyebrow: "i.",
    title: "Technical Services",
    text: "Engineering-led maintenance, compliance & lifecycle planning.",
    img: "/images/heros/hero-technical.webp",
    href: "/services/engineering",
    items: ["HVAC, electrical, plumbing, fire safety", "BMS, IT & data infrastructure", "Energy management & optimisation", "Capital projects & lifecycle planning"],
  },
  {
    eyebrow: "ii.",
    title: "Workplace Support",
    text: "Space planning, concierge, travel & employee experience.",
    img: "/images/heros/hero-workplace.webp",
    href: "/services/workplace",
    items: ["Space planning & utilisation", "Moves, relocations, fit-out", "Concierge & front-of-house", "Travel management solutions"],
  },
  {
    eyebrow: "iii.",
    title: "Hospitality & Housekeeping",
    text: "Cleaning, catering, waste, boardroom management & events.",
    img: "/images/heros/hero-hospitality.webp",
    href: "/services/hospitality",
    items: ["Cleaning & janitorial programmes", "Canteen & catering operations", "Boardroom & meeting management", "Events & client hosting"],
  },
];

export function ApproachSection() {
  return (
    <SectionShell className="pt-0! pb-0!" data-screen-label="Approach">
      <div className="relative overflow-hidden min-h-[480px] lg:min-h-[540px] mb-20 -mx-(--rg-pad-x)">
        {/* Background image */}
        {/* Background image */}
        <div className="absolute inset-0 z-0 h-full w-full">
          <Image
            src="/images/sections/home/approach-hero.webp"
            alt="Operations manager briefing technical team in a modern lobby"
            fill
            priority
            sizes="100vw"
            className="object-cover object-right lg:object-[80%_center]"
          />
        </div>
        {/* Gradient overlay — reduced haze and stopped it earlier so the right side remains clear */}
        <div className="absolute inset-0 bg-linear-to-r from-white via-white/80 via-35% to-transparent to-60%" />
        {/* Text content */}
        <div className="relative z-10 flex items-center h-full min-h-[480px] lg:min-h-[540px] px-(--rg-pad-x)">
          <Reveal delay={200}>
            <div className="max-w-xl">
              <DisplayHeading size="lg">One provider for your <em>entire facility</em>.</DisplayHeading>
              <p className="rg-lede mt-8 text-rg-ink-soft">
                Facility management shouldn&rsquo;t require your leadership team to
                coordinate multiple vendors. Our IFM model consolidates every building
                service under one accountable partner.
              </p>
              <Link href="/services/ifm" className="rg-btn rg-btn-filled mt-10 inline-flex">
                <span>Explore IFM</span><span>→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {pillars.map((pillar, i) => (
          <Reveal key={pillar.title} delay={i * 150} variant="fade" className="h-full">
            <article className="border border-rg-line p-8 flex flex-col gap-6 min-h-[420px] bg-white group hover:bg-rg-bg-2 transition-colors h-full">
              <Reveal variant="img" delay={i * 150} className="aspect-4/3 bg-rg-ink/5 relative overflow-hidden block">
                <Image 
                  src={pillar.img} 
                  alt={pillar.title} 
                  fill 
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700" 
                />
              </Reveal>
              <DisplayHeading as="h3" size="sm" className="m-0 leading-tight group-hover:text-rg-accent transition-colors">{pillar.text}</DisplayHeading>
              <ul className="flex flex-col gap-2 list-none p-0 m-0 text-sm text-rg-ink-soft">
                {pillar.items.map((item) => (
                  <li key={item} className="relative pl-5 before:content-[''] before:absolute before:left-0 before:top-2.5 before:w-3 before:h-px before:bg-rg-line">
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6 border-t border-rg-line-soft">
                <Link href={pillar.href} className="rg-link-arrow">
                  <span>{pillar.eyebrow} — {pillar.title.split(" ")[0]}</span><span className="arrow">→</span>
                </Link>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="relative overflow-hidden min-h-[320px] lg:min-h-[380px] mt-20 -mx-(--rg-pad-x)">
        <div className="absolute inset-0 z-0 h-full w-full">
          <Image
            src="/images/sections/home/sla-agreement-v2.webp"
            alt="Professional businessmen sealing a corporate deal with a handshake"
            fill
            sizes="100vw"
            className="object-cover object-right"
          />
        </div>
       <div className="absolute inset-0 bg-linear-to-r from-white/95 via-white/60 via-30% to-transparent to-55%" />
        {/* Bottom edge fades slightly dark to match The Difference section below */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-black/40 to-transparent z-1 pointer-events-none" />
        <div className="relative z-10 flex items-center h-full min-h-[320px] lg:min-h-[380px] px-(--rg-pad-x)">
          <Reveal delay={200}>
            <DisplayHeading as="h3" size="md" className="m-0 max-w-2xl">
              One SLA, one helpdesk, one account manager, one monthly report — <em>across everything</em>.
            </DisplayHeading>
          </Reveal>
        </div>
      </div>
    </SectionShell>
  );
}
