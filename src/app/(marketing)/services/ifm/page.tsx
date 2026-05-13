import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  SectionShell,
  DisplayHeading,
  Reveal
} from "@/components/public";

export const metadata: Metadata = {
  title: "Integrated Facility Management | Raymond Gray",
  description: "One partner for your entire facility. Raymond Gray consolidates technical, workplace, and hospitality services under one accountable IFM framework.",
};

export default function IFMPage() {
  return (
    <main className="rg-public relative">
      {/* Hero Section */}
      <section className="rg-page-hero">
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/heros/hero-ifm.webp" 
            alt="Integrated Facility Management" 
            fill 
            priority 
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <Reveal variant="line" delay={300}>
          <DisplayHeading as="h1" size="xl">
            One <em>partner</em><br />
            for your entire<br />
            facility.
          </DisplayHeading>
        </Reveal>
        <div className="rg-page-hero-bottom grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-end">
          <Reveal delay={500}>
            <div className="flex flex-col gap-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/70 m-0">
                One Point of Contact. One Standard of Excellence. One Invoice.
              </p>
              <p className="rg-lede m-0">
                Facility management shouldn&rsquo;t turn you into a full-time vendor coordinator.
                Raymond Gray consolidates Technical Services, Workplace Support, and
                Hospitality &amp; Housekeeping under one accountable partner. Every
                building system, every workplace service, and every hospitality
                standard — managed as one integrated programme. One helpdesk. One account manager. One SLA framework. One board-ready monthly report.
              </p>
            </div>
          </Reveal>
          <Reveal delay={600} className="flex flex-wrap justify-start lg:justify-end gap-3 md:gap-4">
            <Link href="/discovery" className="rg-btn rg-btn-filled">
              <span>Pre-Mobilisation Form</span><span>→</span>
            </Link>
            <Link href="/contact" className="rg-btn rg-btn-outline">
              <span>Schedule Assessment</span><span>→</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Advantage Section */}
      <SectionShell className="pt-(--rg-section-y) pb-16 lg:pb-24" data-screen-label="IFM Advantage">
        {/* Full Background Image */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Image 
            src="/images/sections/ifm/advantage.webp" 
            alt="Premium architectural detail" 
            fill 
            priority
            sizes="100vw"
            className="object-cover brightness-[0.5]" 
          />
        </div>

        <div className="relative z-10 text-white">
          <div className="mb-12 text-center">
            <Reveal>
              <span className="font-mono text-[10px] tracking-widest uppercase text-white/70 block mb-4"></span>
            </Reveal>
            <Reveal delay={100}>
              <DisplayHeading as="h2" size="xl" className="text-white m-0">When everything is <em>connected</em>, everything is accountable.</DisplayHeading>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-b border-white/20">
          {[
            { id: "01", title: "Single Accountability.", desc: "One manager owns performance across all three pillars — no gaps, no ambiguity." },
            { id: "02", title: "Service Synergy.", desc: "Teams share one helpdesk — issues are logged, routed, and resolved together." },
            { id: "03", title: "Governance & Reporting.", desc: "Audit trails, compliance schedules, and board-ready monthly reporting." },
            { id: "04", title: "Consistent Standards.", desc: "The same UK-trained discipline applied across engineering, housekeeping, and hospitality." },
          ].map((item, idx) => (
            <Reveal key={item.id} delay={idx * 100} variant="fade">
              <div className="p-8 lg:p-10 border-b last:border-b-0 lg:border-b-0 border-white/20 lg:border-r lg:last:border-r-0 flex flex-col justify-start">
                <DisplayHeading as="h3" size="sm" className="mb-4 text-white min-h-[3rem]">{item.title}</DisplayHeading>
                <p className="text-sm text-white/80 leading-relaxed">{item.desc}</p>
              </div>
            </Reveal>
          ))}
          </div>
        </div>
      </SectionShell>

      {/* Three Pillars Section */}
      <SectionShell className="pt-0 pb-0" data-screen-label="Three Pillars">
        <div className="mb-16 text-center">
          <Reveal>
            <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="xl" className="m-0">A service catalogue, <em>integrated</em>.</DisplayHeading>
          </Reveal>
        </div>

        <Reveal delay={100} variant="fade">
          <div className="aspect-21/9 relative overflow-hidden mb-12 lg:mb-20">
            <Image
              src="/images/sections/ifm/pillars.webp"
              alt="Three service binders on a walnut conference table"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        {[
          { 
            id: "i.", pillar: "Pillar 01", title: <>Technical <em>Services</em>.</>, href: "/services/engineering", num: "03",
            items: ["HVAC, electrical, plumbing, fire safety", "Generators, UPS, BMS & controls", "IT & data infrastructure", "Energy management & optimisation", "HSE & compliance", "Fleet & auto engineering", "Capital projects & lifecycle planning"]
          },
          { 
            id: "ii.", pillar: "Pillar 02", title: <>Workplace <em>Support</em>.</>, href: "/services/workplace", num: "04",
            items: ["Space planning & utilisation", "Moves & relocations", "Concierge & front-of-house", "Travel management solutions", "Security systems", "Décor, fit-out & furniture", "Wellbeing & workplace experience"]
          },
          { 
            id: "iii.", pillar: "Pillar 03", title: <>Hospitality & <em>Housekeeping</em>.</>, href: "/services/hospitality", num: "05",
            items: ["Cleaning & janitorial programmes", "Washroom hygiene", "Canteen & catering operations", "Waste & recycling management", "Boardroom & meeting support", "Events & client hosting", "Landscaping & grounds"]
          },
        ].map((pillar, idx) => (
          <Reveal key={pillar.id} delay={idx * 150} variant="fade">
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 lg:gap-20 pt-12 pb-0 border-t border-rg-line last:border-b">
              <div className="flex flex-col gap-4">
                <DisplayHeading as="h2" size="md" className="m-0">{pillar.title}</DisplayHeading>
                {/* Link pointer removed per user request to simplify layout */}
              </div>
              <div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-3 list-none p-0 m-0">
                  {pillar.items.map((item) => (
                    <li key={item} className="relative pl-6 py-2 border-b border-rg-line-soft last:border-0 md:nth-last-[-n+2]:border-0 before:content-[''] before:absolute before:left-0 before:top-[18px] before:w-3 before:h-px before:bg-rg-ink-mute text-rg-ink-soft text-sm hover:text-rg-ink hover:pl-7 transition-all duration-300">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        ))}
      </SectionShell>

      {/* Engagement Timeline */}
      <SectionShell className="pt-(--rg-section-y) pb-16 lg:pb-24" data-screen-label="Engagement">
        {/* Abstract Background Texture */}
        {/* Abstract Background Texture */}
        <div className="absolute inset-0 z-0 opacity-[0.8] pointer-events-none">
          <Image 
            src="/images/sections/ifm/trace-bg.webp" 
            alt="" 
            fill 
            className="object-cover" 
          />
        </div>

        <div className="relative z-10">
          <div className="mb-16 text-center">
            <Reveal>
              <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
            </Reveal>
            <Reveal delay={100}>
              <DisplayHeading as="h2" size="xl" className="m-0">From assessment to <em>continuous improvement</em>.</DisplayHeading>
            </Reveal>
          </div>

          <div className="pl-[64px] max-w-4xl mx-auto">
            <div className="absolute top-8 bottom-8 left-[28px] w-px bg-rg-line" />
            <ul className="flex flex-col gap-0 list-none p-0 m-0">
              {[
                { phase: "PHASE 01", title: "Discovery & Site Assessment", desc: "Confirming assets, areas, operating hours, and service volumes." },
                { phase: "PHASE 02", title: "Customised Proposal", desc: "Staffing matrix, SLA parameters, scope definition, and transparent pricing." },
                { phase: "PHASE 03", title: "Structured Mobilisation", desc: "Asset audits, team inductions, and systems setup for seamless go-live." },
                { phase: "PHASE 04", title: "Integrated Delivery", desc: "Live operations under one SLA, one helpdesk, one governance model." },
                { phase: "PHASE 05", title: "Monthly Reporting & Continuous Improvement", desc: "Performance data, compliance status, capital outlook." },
              ].map((step, idx) => (
                <Reveal key={step.phase} delay={idx * 100} variant="fade">
                  <li className="relative py-6 last:pb-0 group">
                    <div className="absolute left-[-42px] top-8 w-2.5 h-2.5 rotate-45 bg-rg-bg border border-rg-accent shadow-[0_0_0_4px_var(--rg-bg)] group-hover:scale-125 transition-transform duration-300" />
                    <span className="font-mono text-[11px] tracking-widest uppercase text-rg-accent mb-2 block">{step.phase}</span>
                    <DisplayHeading as="h4" size="sm" className="mb-3">{step.title}</DisplayHeading>
                    <p className="text-rg-ink-soft text-base max-w-2xl">{step.desc}</p>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </SectionShell>

      {/* Assessment Section (Inverted) */}
      <section className="relative bg-[#0a0a0a] text-white pt-20 pb-(--rg-section-y) px-(--rg-pad-x) grid grid-cols-1 lg:grid-cols-2 gap-16 items-start" data-screen-label="Assessment">
        <Reveal>
          <div>
            <DisplayHeading as="h2" size="lg" className="text-white leading-tight">Equipment Assessment <em>first</em>. Pricing tailored to your building — never templated.</DisplayHeading>
            <p className="text-white/75 text-xl mt-8 mb-12">All IFM engagements begin with a short on-site assessment.</p>
            <Link href="/discovery" className="rg-btn rg-btn-outline border-white/30 text-white hover:bg-white hover:text-rg-ink">
              <span>Pre-Mobilisation Form</span><span>→</span>
            </Link>
          </div>
        </Reveal>

        <Reveal delay={300}>
          <div className="bg-white/5 p-8 lg:p-12 border border-white/10 backdrop-blur-sm">
            <div className="mb-8 pb-4 border-b border-white/10 flex justify-between items-end">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">Audit Checklist — v1.0</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rg-accent">Required</span>
            </div>
            <ul className="flex flex-col gap-4 list-none p-0 m-0">
              {[
                "Asset inventory across HVAC, electrical, plumbing, BMS, IT.",
                "Floor areas, finishes, and external footprint.",
                "Operating hours, shifts, and staff peak loads.",
                "Security, access, and contractor management requirements.",
                "Waste profile, segregation, and recycling targets.",
                "Catering, canteen, and hospitality service expectations.",
              ].map((item) => (
                <li key={item} className="flex gap-4 items-baseline text-white/85 text-base hover:text-white transition-colors">
                  <span className="text-rg-accent font-mono text-xl">+</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
