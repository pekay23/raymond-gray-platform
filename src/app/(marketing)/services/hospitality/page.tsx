

import Image from "next/image";
import Link from "next/link";
import { 
  SectionShell, 
  DisplayHeading, 
  Reveal,
  FinalCtaSection
} from "@/components/public";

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
            The first thing<br />
            your guests <em>feel</em>.<br />
            The reason they return.
          </DisplayHeading>
        </Reveal>
        <div className="rg-page-hero-bottom grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-end">
          <Reveal delay={500}>
            <p className="rg-lede">
              A property speaks before anyone says hello. Pristine surfaces. Quiet
              order. Air that smells of nothing in particular. Raymond Gray builds
              and operates housekeeping and hospitality programmes that turn
              environments into experiences — across corporate offices, hotels,
              hospitals, residences, and everywhere in between.
            </p>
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
      <SectionShell className="pt-0 pb-0" data-screen-label="Presentation">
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
            <div className="aspect-21/9 relative overflow-hidden mb-20 lg:mb-32">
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
      <SectionShell className="pt-0 pb-0" data-screen-label="Services">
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
            id: "i.", title: <>Cleaning &amp; <em>Janitorial</em>.</>, lede: "Comprehensive cleaning across all areas — from offices to plant rooms — verified by regular supervisor checks.",
            items: ["Daily cleaning across all occupied areas", "Periodic deep cleans & treatments", "Post-construction & handover cleans", "Documented auditable standards"],
            img: "/images/sections/hospitality/disciplines-1.webp"
          },
          {
            id: "ii.", title: <>Washroom <em>Hygiene</em>.</>, lede: "Washroom standards are noticed immediately. We manage consumables, sanitisation, and hygiene monitoring.",
            items: ["Consumables management — soap, paper, sanitiser", "Sanitisation & hygiene monitoring", "Periodic deep cleans & ceramic treatment", "Compliance with health standards"],
            img: "/images/sections/hospitality/disciplines-2.webp"
          },
          {
            id: "iii.", title: <>Canteen &amp; <em>Catering</em>.</>, lede: "Fuel your workforce with fresh, affordable meals. From menu planning to hygiene and cashless payment.",
            items: ["Daily canteen and cafeteria operations", "Menu planning & food safety (HACCP)", "Cashless payment integration", "Catering for meetings & events"],
            img: "/images/sections/hospitality/disciplines-3.webp"
          },
          {
            id: "iv.", title: <>Waste &amp; <em>Recycling</em>.</>, lede: "Keep your facility clean, compliant, and contributing to your sustainability commitments.",
            items: ["Waste collection, segregation & disposal", "Recycling stream & stream management", "Waste profiling and volume reporting", "Sustainability target alignment"],
            img: "/images/sections/hospitality/disciplines-4.webp"
          },
          {
            id: "v.", title: <>Boardroom &amp; <em>Meeting Rooms</em>.</>, lede: "Every boardroom tells your clients what your standards are. We manage setup and reset between bookings.",
            items: ["Pre-meeting setup to defined briefs", "AV and technology readiness checks", "Catering coordination for in-room service", "Reset and turnaround between bookings"],
            img: "/images/sections/hospitality/disciplines-5.webp"
          },
          {
            id: "vi.", title: <>Events &amp; <em>Client Hosting</em>.</>, lede: "Our team is trained to operate at corporate client standards, not commercial event standards.",
            items: ["Event planning & logistics coordination", "Cocktail & drinks reception management", "VIP hosting — curated arrival experiences", "Full event setup, service, and teardown"],
            img: "/images/sections/hospitality/disciplines-6.webp"
          },
          {
            id: "vii.", title: <>Landscaping &amp; <em>External</em>.</>, lede: "The external environment is the first thing anyone sees. We set the right expectation before guests step inside.",
            items: ["Grounds & garden maintenance", "External area cleaning & upkeep", "Car park management & line marking", "Seasonal planting & presentation"],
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
                Because Hospitality is part of our IFM model, teams have full visibility. 
                A planned engineering shutdown triggers an immediate adjustment to 
                cleaning schedules. Everything is joined — not separated.
              </p>
            </div>
            <ul className="flex flex-col gap-4 list-none p-0 m-0">
              {[
                "Engineering-cleaning sync",
                "VIP-Event helpdesk brief",
                "Smart schedule adjustments",
                "Single-point accountability"
              ].map((point) => (
                <li key={point} className="flex gap-4 items-baseline text-white/85 text-base font-mono">
                  <span className="text-rg-accent">+</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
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

      {/* Where We Operate Section */}
      <SectionShell className="pt-24 pb-24 border-t border-rg-line" data-screen-label="Sectors">
        <div className="mb-16 text-center">
          <Reveal>
            <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="xl" className="m-0">From corporate floors to <em>five-star suites</em>.</DisplayHeading>
          </Reveal>
        </div>

        <Reveal delay={100} variant="fade">
          <div className="aspect-21/7 relative overflow-hidden mb-20">
            <Image
              src="/images/sections/hospitality/sectors.webp"
              alt="Aerial view of luxury hospitality environments"
              fill
              sizes="100vw"
              priority
              className="object-cover"
            />
          </div>
        </Reveal>

        <div className="max-w-3xl mx-auto">
          {[
            { n: "01", t: "Corporate offices" },
            { n: "02", t: "Hotels & resorts" },
            { n: "03", t: "Hospitals & healthcare" },
            { n: "04", t: "Embassies & residences" },
            { n: "05", t: "Industrial & manufacturing" },
            { n: "06", t: "Educational institutions" },
          ].map((step, idx) => (
            <Reveal key={step.n} delay={idx * 80} variant="fade">
              <div className="flex flex-col items-center text-center py-10 border-b border-rg-line last:border-0 group">
                <span className="font-mono text-xs text-rg-accent mb-4 group-hover:scale-110 transition-transform">{step.n}</span>
                <DisplayHeading as="h4" size="sm" className="m-0 leading-tight">{step.t}</DisplayHeading>
              </div>
            </Reveal>
          ))}
        </div>
      </SectionShell>
      <FinalCtaSection 
        title={<>Discuss Hospitality &amp; <em>Housekeeping</em> Services.</>}
        label="— Start with an Assessment"
      />
    </main>
  );
}
