import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  SectionShell,
  DisplayHeading,
  Reveal
} from "@/components/public";

export const metadata: Metadata = {
  title: "Services | Raymond Gray",
  description: "Explore Raymond Gray's full service catalogue including integrated facility management, engineering, workplace support, hospitality, automotive, and specialist construction services.",
};

const coreServices = [
  ["01", "Integrated Facility Management", "One SLA, one helpdesk, one report across technical, workplace, and hospitality services.", "/images/services/card-ifm.webp", "/services/ifm"],
  ["02", "Technical Services", "Engineering-led maintenance, compliance, asset health, and lifecycle planning.", "/images/services/card-technical.webp", "/services/engineering"],
  ["03", "Workplace Support", "Experience, space planning, travel, front-of-house, moves, security, and operational flow.", "/images/heros/hero-workplace.webp", "/services/workplace"],
  ["04", "Hospitality & Housekeeping", "Presentation, hygiene, catering, boardroom support, events, waste, and external environment.", "/images/services/card-hospitality.webp", "/services/hospitality"],
  ["05", "EV & Automotive Services", "EV sales, mixed-fleet maintenance, charging infrastructure, and fleet management.", "/images/heros/hero-ev.webp", "/services/vehicle-repairs"],
  ["06", "Specialist & Bespoke", "Construction finishing, Build My Home For Me, private estates, and custom technical commissions.", "/images/heros/hero-construction.webp", "/services/construction"],
];

const technicalScope = [
  "HVAC, Electrical & Plumbing",
  "Generators, UPS & Power Systems",
  "Fire Safety & Life Systems",
  "BMS & Controls Optimization",
  "IT & Data Infrastructure",
  "Energy Management & Sustainability",
  "HSE & Compliance Audits",
  "Capital Projects & Lifecycle",
];

const workplaceScope = [
  "Space Planning & Utilization",
  "Moves & Relocations",
  "Concierge & Front-of-House",
  "Travel Management Solutions",
  "Security & Access Systems",
  "Décor, Fit-out & Furniture",
  "Wellbeing & Workplace Experience",
];

const hospitalityScope = [
  "Cleaning & Janitorial Programmes",
  "Washroom Hygiene",
  "Canteen & Catering Operations",
  "Waste & Recycling Management",
  "Boardroom & Meeting Support",
  "Events & Client Hosting",
  "Landscaping & Grounds Management",
  "Pest Control & Fumigation",
];

export default function ServicesPage() {
  return (
    <main className="rg-public relative">
      <section className="rg-page-hero min-h-[60svh]! lg:min-h-[75svh]! flex flex-col justify-center text-center" data-screen-label="Services">
        <div className="rg-hero-media" aria-hidden="true">
          <Reveal variant="img" className="h-full w-full">
            <Image src="/images/heros/hero-services-index.webp" alt="" fill sizes="100vw" priority className="object-cover opacity-30 saturate-[0.85]" />
          </Reveal>
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-(--rg-pad-x)">
          <Reveal variant="line" delay={300}>
            <DisplayHeading as="h1" size="xl" className="text-white m-0 drop-shadow-sm [&_em]:text-emerald-300">A service catalogue, <em>integrated</em>.</DisplayHeading>
          </Reveal>
          <div className="mt-8">
            <Reveal delay={500}>
              <p className="rg-lede text-white/90 max-w-2xl mx-auto">
                Raymond Gray brings building systems, workplace operations, hospitality, automotive, and bespoke residential work under one disciplined operating model.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="rg-service-strip" data-screen-label="Core Services">
        {coreServices.map(([num, title, desc, img, href], idx) => (
          <Reveal key={title} delay={idx * 100} variant="fade">
            <Link href={href} className="group block border-r border-rg-line last:border-r-0">
              <div className="rg-img rg-img-4-3 relative overflow-hidden mb-6">
                <Image 
                  src={img} 
                  alt={title} 
                  fill 
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="group-hover:scale-105 transition-transform duration-700" 
                />
              </div>

              <DisplayHeading as="h3" size="md" className="mt-4 mb-3">{title}</DisplayHeading>
              <p className="text-rg-ink-soft text-sm leading-relaxed mb-6 max-w-[32ch]">{desc}</p>
              <div className="rg-cta-row border-t border-rg-line-soft pt-4 flex justify-between items-center opacity-60 group-hover:opacity-100 transition-opacity">
                <span className="font-mono text-[10px] uppercase tracking-widest">Open</span>
                <span>↗</span>
              </div>
            </Link>
          </Reveal>
        ))}
      </section>

      <SectionShell className="relative pt-12 lg:pt-20 pb-24 lg:pb-40 overflow-hidden" data-screen-label="Integrated Scope">
        {/* Background Systems Grid */}
        <div className="absolute inset-0 z-0 opacity-15 pointer-events-none">
          <Image 
            src="/images/sections/abstract-systems.webp" 
            alt="" 
            fill 
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <div className="relative z-10 grid lg:grid-cols-2 gap-16 lg:gap-24 items-end mb-20 lg:mb-32">
          <Reveal>
            <div className="max-w-xl">
              <span className="font-mono text-lg tracking-[0.2em] uppercase text-rg-accent block mb-6">Integrated Scope</span>
              <DisplayHeading as="h2" size="lg">Everyday operations, <em>properly governed</em>.</DisplayHeading>
            </div>
          </Reveal>
          <Reveal delay={200}>
            <div className="max-w-lg">
              <p className="text-xl text-rg-ink-soft leading-relaxed">
                Facility management shouldn&apos;t turn you into a full-time vendor coordinator. Raymond Gray consolidates Technical, Workplace, and Hospitality services under one accountable partner.
              </p>
            </div>
          </Reveal>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16 lg:gap-24">
          {/* Pillar 1: Technical */}
          <Reveal delay={200}>
            <div className="space-y-10">
              <div className="pb-8 border-b border-rg-line">
                <DisplayHeading as="h3" size="sm" className="mb-4">Technical <em>Services</em>.</DisplayHeading>
                <p className="text-sm text-rg-ink-soft">Engineering reliability, compliance, and asset health.</p>
              </div>
              <ul className="space-y-4">
                {technicalScope.map((item) => (
                  <li key={item} className="flex gap-4 items-start group">
                    <span className="w-1.5 h-1.5 rounded-full bg-rg-accent mt-1.5 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity" />
                    <span className="text-sm text-rg-ink-soft group-hover:text-rg-ink transition-colors">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Pillar 2: Workplace */}
          <Reveal delay={200}>
            <div className="space-y-10">
              <div className="pb-8 border-b border-rg-line">
                <DisplayHeading as="h3" size="sm" className="mb-4">Workplace <em>Support</em>.</DisplayHeading>
                <p className="text-sm text-rg-ink-soft">Space planning, mobility, and user experience.</p>
              </div>
              <ul className="space-y-4">
                {workplaceScope.map((item) => (
                  <li key={item} className="flex gap-4 items-start group">
                    <span className="w-1.5 h-1.5 rounded-full bg-rg-accent mt-1.5 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity" />
                    <span className="text-sm text-rg-ink-soft group-hover:text-rg-ink transition-colors">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Pillar 3: Hospitality */}
          <Reveal delay={300}>
            <div className="space-y-10">
              <div className="pb-8 border-b border-rg-line">
                <DisplayHeading as="h3" size="sm" className="mb-4">Hospitality & <em>Housekeeping</em>.</DisplayHeading>
                <p className="text-sm text-rg-ink-soft">Presentation, hygiene, and five-star client hosting.</p>
              </div>
              <ul className="space-y-4">
                {hospitalityScope.map((item) => (
                  <li key={item} className="flex gap-4 items-start group">
                    <span className="w-1.5 h-1.5 rounded-full bg-rg-accent mt-1.5 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity" />
                    <span className="text-sm text-rg-ink-soft group-hover:text-rg-ink transition-colors">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </SectionShell>

      <section className="relative bg-[#161616] text-white py-24 lg:py-40 px-(--rg-pad-x) grid grid-cols-1 lg:grid-cols-2 gap-16 items-start overflow-hidden" data-screen-label="Get Started">
        {/* Background Systems Grid - Force Visibility on Dark */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none invert">
          <Image 
            src="/images/sections/abstract-systems.webp" 
            alt="" 
            fill 
            sizes="100vw"
            className="object-cover"
          />
        </div>
        
        <Reveal className="relative z-10">
          <div>
            <span className="font-mono text-xs tracking-widest uppercase text-emerald-400 mb-8 block">— Get Started</span>
            <DisplayHeading as="h2" size="lg" className="text-white">Tell us what you need managed.</DisplayHeading>
            <p className="text-xl text-white/70 mt-6 max-w-[40ch] leading-relaxed">We will scope the site, confirm service volumes, and return a proposal built around the real operation.</p>
          </div>
        </Reveal>
        
        <Reveal delay={300} className="relative z-10 lg:justify-self-end">
          <Link href="/contact" className="rg-btn rg-btn-filled">
            Schedule Assessment <span>→</span>
          </Link>
        </Reveal>
      </section>
    </main>
  );
}
