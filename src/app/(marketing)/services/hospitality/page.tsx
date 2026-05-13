import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  SectionShell,
  DisplayHeading,
  Reveal,
  FinalCtaSection
} from "@/components/public";

export const metadata: Metadata = {
  title: "Hospitality Services | Raymond Gray",
  description: "Professional hospitality and housekeeping services including cleaning, washroom hygiene, catering, waste management, and event hosting to consistent documented standards.",
};

export default function HospitalityPage() {
  return (
    <main className="rg-public relative">
      {/* Hero Section */}
      <section className="rg-page-hero" data-screen-label="Hospitality">
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/heros/hospitality.webp" 
            alt="Hospitality & Housekeeping Standards" 
            fill 
            priority 
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <Reveal variant="line" delay={300}>
          <DisplayHeading as="h1" size="xl">
            Workplaces are<br />
            judged by <em>presentation</em>.<br />
          </DisplayHeading>
        </Reveal>
        <div className="rg-page-hero-bottom grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-end">
          <Reveal delay={500}>
            <div className="flex flex-col gap-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/70 m-0">
                Every surface tells your people what your standards are.
              </p>
              <p className="rg-lede m-0">
                Raymond Gray delivers Hospitality &amp; Housekeeping services to consistent, 
                documented standards — managed as an integrated part of our IFM framework 
                alongside Technical and Workplace delivery. The result is a facility that always 
                looks, smells, and feels the way a high-performing workplace should.
              </p>
            </div>
          </Reveal>
          <Reveal delay={600} className="flex justify-start lg:justify-end gap-4">
            <Link href="/discovery" className="rg-btn rg-btn-filled">
              <span>Hospitality Assessment</span><span>→</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Programmes Section */}
      {/* Hygiene & Standards Section */}
      <SectionShell className="pt-0 pb-0!" data-screen-label="Presentation">
        {/* Abstract Background Texture */}
        <div className="absolute inset-0 z-0 opacity-[0.15] pointer-events-none">
          <Image 
            src="/images/sections/ifm/grid-bg.webp" 
            alt="" 
            fill 
            sizes="100vw"
            className="object-cover" 
          />
        </div>

        <div className="relative z-10">
          <div className="mb-16 text-center">
            <Reveal>
              <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
            </Reveal>
            <Reveal delay={100}>
              <DisplayHeading as="h2" size="xl" className="m-0">Workplaces are judged by <em>presentation</em>.</DisplayHeading>
            </Reveal>
          </div>

          <Reveal delay={100} variant="fade">
            <div className="aspect-21/9 relative overflow-hidden mb-0!">
              <Image
                src="/images/sections/hospitality/hygiene-bg.webp"
                alt="Pristine washroom hygiene standards"
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </SectionShell>

      {/* Seven Pillars Section */}
      <SectionShell className="pt-20 lg:pt-32! pb-0!" data-screen-label="Services">
        <div className="mb-16 text-center">
          <Reveal>
            <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="xl" className="m-0">Seven pillars, <em>one standard</em>.</DisplayHeading>
          </Reveal>
        </div>

        {[
          {
            id: "i.", title: <>Cleaning &amp; <em>Janitorial</em>.</>, lede: "Comprehensive cleaning across all areas — from open-plan offices to stairwells, car parks, and plant rooms — verified by regular supervisor checks.",
            items: ["Daily cleaning across all occupied areas", "Periodic deep cleans and specialist treatments", "Post-construction and building handover cleans", "Cleaning to documented standard — auditable and consistent"],
            img: "/images/sections/hospitality/disciplines-1.webp"
          },
          {
            id: "ii.", title: <>Washroom <em>Hygiene</em>.</>, lede: "Washroom standards are noticed immediately. We manage consumables, sanitisation schedules, and hygiene monitoring to ensure expectations are met.",
            items: ["Consumables management — paper, soap, sanitiser", "Sanitisation programme and hygiene monitoring", "Periodic deep cleans and ceramic treatment", "Compliance with hygiene and health standards"],
            img: "/images/sections/hospitality/disciplines-2.webp"
          },
          {
            id: "iii.", title: <>Canteen &amp; <em>Catering Operations</em>.</>, lede: "Fuel your workforce with fresh, affordable meals. From menu planning and daily service to hygiene controls and cashless payment.",
            items: ["Menu planning aligned to workforce preferences", "Daily canteen and cafeteria operations", "Hygiene controls, HACCP compliance, and food safety", "Cashless payment integration", "Catering for meetings, events, and boardroom hospitality"],
            img: "/images/sections/hospitality/disciplines-3.webp"
          },
          {
            id: "iv.", title: <>Waste Management &amp; <em>Recycling</em>.</>, lede: "Structured waste management that keeps your facility clean, compliant, and contributing to your sustainability commitments.",
            items: ["Waste collection, segregation, and disposal", "Recycling programmes and stream management", "Waste profiling and volume reporting", "Alignment with environmental and sustainability targets"],
            img: "/images/sections/hospitality/disciplines-4.webp"
          },
          {
            id: "v.", title: <>Boardroom &amp; <em>Meeting Management</em>.</>, lede: "Your meeting rooms are often the first impression a partner has of your organisation. We manage setup, standards, and reset.",
            items: ["Pre-meeting setup to defined brief", "AV and technology readiness check", "Catering coordination for in-room service", "Reset and turnaround between bookings"],
            img: "/images/sections/hospitality/disciplines-5.webp"
          },
          {
            id: "vi.", title: <>Events, Cocktails &amp; <em>Hosting</em>.</>, lede: "End-to-end event management for internal and client-facing functions. Our team operates to high corporate standards.",
            items: ["Event planning and logistics coordination", "Cocktail and drinks reception management", "Client and VIP hosting — curated arrival and hospitality", "Full event setup, service, and teardown", "Post-event clean and space reset"],
            img: "/images/sections/hospitality/disciplines-6.webp"
          },
          {
            id: "vii.", title: <>Landscaping &amp; <em>External</em>.</>, lede: "The external environment is the first thing anyone sees. We maintain grounds to a standard that sets the right expectation.",
            items: ["Grounds and garden maintenance", "External area cleaning and upkeep", "Car park management and line marking", "Seasonal planting and external presentation"],
            img: "/images/sections/hospitality/disciplines-7.webp"
          }
        ].map((disc, idx) => (
          <Reveal key={disc.id} delay={idx * 150} variant="fade">
            <div className={`grid grid-cols-1 lg:grid-cols-[1fr_1.2fr_0.8fr] gap-8 lg:gap-20 py-16 border-t border-rg-line last:border-b items-start`}>
              <div className="flex flex-col gap-4">
                <DisplayHeading as="h2" size="md" className="m-0">{disc.title}</DisplayHeading>
                <p className="text-rg-ink-soft text-base leading-relaxed">{disc.lede}</p>
              </div>
              <div>
                <ul className="flex flex-col gap-2 list-none p-0 m-0">
                  {disc.items.map((item) => (
                    <li key={item} className="relative pl-6 py-3 border-b border-rg-line-soft last:border-0 before:content-[''] before:absolute before:left-0 before:top-[22px] before:w-3 before:h-px before:bg-rg-ink-mute text-rg-ink-soft text-sm hover:text-rg-ink hover:pl-7 transition-all duration-300">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="aspect-4/5 relative overflow-hidden order-first lg:order-last">
                <Image 
                  src={disc.img} 
                  alt="" 
                  fill 
                  priority={idx === 0}
                  sizes="(max-width: 1280px) 100vw, 400px"
                  className="object-cover" 
                />
              </div>
            </div>
          </Reveal>
        ))}
      </SectionShell>

      {/* Integration Advantage Slab */}
      <section className="relative bg-[#0a0a0a] text-white py-(--rg-section-y) px-(--rg-pad-x) overflow-hidden" data-screen-label="Integration">
        {/* Abstract Background Texture */}
        <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
          <Image 
            src="/images/sections/ifm/trace-bg.webp" 
            alt="" 
            fill 
            sizes="100vw"
            className="object-cover" 
          />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="mb-16 text-center">
            <Reveal>
              <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
            </Reveal>
            <Reveal delay={100}>
              <DisplayHeading as="h2" size="xl" className="text-white m-0">Connected teams, <em>seamless facility</em>.</DisplayHeading>
            </Reveal>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 bg-white/5 p-8 lg:p-12 border border-white/10 backdrop-blur-md">
            <div>
              <p className="text-white/85 text-lg leading-relaxed m-0">
                Because Hospitality &amp; Housekeeping is delivered as part of our IFM model, our teams 
                have full visibility of the building&rsquo;s operational state. A planned engineering shutdown 
                triggers an immediate adjustment to cleaning schedules. 
              </p>
            </div>
            <div className="flex flex-col gap-6">
              <p className="text-white/85 text-lg leading-relaxed m-0">
                A high-profile client event triggers a boardroom deep clean and a catering brief from the 
                same helpdesk. The teams are joined — not separated.
              </p>
              <ul className="flex flex-col gap-4 list-none p-0 m-0">
                {[
                  "Immediate schedule adjustments",
                  "High-profile event alignment",
                  "Unified helpdesk governance",
                ].map((point) => (
                  <li key={point} className="flex gap-4 items-baseline text-white/85 text-base font-mono">
                    <span className="text-rg-accent">+</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Performance Metrics Slab */}
      <section className="relative bg-[#0a0a0a] text-white py-(--rg-section-y) px-(--rg-pad-x) overflow-hidden border-t border-white/10" data-screen-label="Performance">
        {/* Atmospheric Glow */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04)_0%,transparent_70%)] pointer-events-none" />

        <div className="relative z-10 mb-16 text-center">
          <Reveal>
            <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="xl" className="text-white m-0">Luxury standards, <em>industrial discipline</em>.</DisplayHeading>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-white/15">
          {[
            { n: <>SOP<em>s</em></>, lab: "Standard Operating Procedures" },
            { n: <>Audit<em>ed</em></>, lab: "Cleaning compliance" },
            { n: <>Eco<em>·</em></>, lab: "Chemicals & protocols" },
            { n: <><em>24</em>/7</>, lab: "Coverage available" },
          ].map((stat, idx) => (
            <Reveal key={idx} delay={idx * 100}>
              <div className="p-8 lg:p-12 border-r border-white/15 last:border-r-0 flex flex-col gap-4 items-center text-center">
                <DisplayHeading as="h3" size="lg" className="text-white m-0 text-5xl lg:text-7xl">{stat.n}</DisplayHeading>
                <span className="font-mono text-[10px] tracking-widest uppercase text-white/50">{stat.lab}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>


      <FinalCtaSection 
        title={<>Discuss Hospitality &amp; <em>Housekeeping</em> Services.</>}
        label="— Start with an Assessment"
      />
    </main>
  );
}
