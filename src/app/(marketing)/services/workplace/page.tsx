

import Image from "next/image";
import Link from "next/link";
import { 
  SectionShell, 
  DisplayHeading, 
  Reveal,
  FinalCtaSection
} from "@/components/public";

export default function WorkplacePage() {
  return (
    <main className="rg-public relative">
      {/* Hero Section */}
      <section className="rg-page-hero" data-screen-label="Workplace">
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/heros/workplace.webp" 
            alt="Workplace Support Operations" 
            fill 
            priority 
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <Reveal variant="line" delay={300}>
          <DisplayHeading as="h1" size="xl">
            The unseen<br />
            <em>logistics</em> of<br />
            a productive day.
          </DisplayHeading>
        </Reveal>
        <div className="rg-page-hero-bottom grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-end">
          <Reveal delay={500}>
            <p className="rg-lede">
              A workplace runs on a thousand small operations no one notices —
              until they fail. Mailrooms. Front desks. Office services. Warehouses.
              Document control. We operate the layer that keeps your people moving,
              your stock flowing, and your space ready for whatever comes next.
            </p>
          </Reveal>
          <Reveal delay={600} className="flex justify-start lg:justify-end gap-4">
            <Link href="/discovery" className="rg-btn rg-btn-filled">
              <span>Workplace Assessment</span><span>→</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Service Lines Section */}
      {/* Space Planning Section */}
      <SectionShell className="pt-0 pb-0" data-screen-label="Planning">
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
              <DisplayHeading as="h2" size="xl" className="m-0">Your floor plate is a <em>strategic asset</em>.</DisplayHeading>
            </Reveal>
          </div>

          <Reveal delay={100} variant="fade">
            <div className="aspect-21/9 relative overflow-hidden mb-20 lg:mb-32">
              <Image
                src="/images/sections/workplace/space-planning.webp"
                alt="Technical space planning overlay"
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
            <DisplayHeading as="h2" size="xl" className="m-0">Seven pillars, <em>integrated</em> delivery.</DisplayHeading>
          </Reveal>
        </div>

        {[
          {
            id: "i.", title: <>Concierge &amp; <em>Front-of-House</em>.</>, lede: "Make a great first impression, every time. Professional visitor management and VIP hosting.",
            items: ["Visitor arrival management & sign-in", "Meeting room booking & setup coordination", "Parcel, courier & delivery management", "Concierge and VIP hosting support"],
            img: "/images/sections/workplace/disciplines-1.webp"
          },
          {
            id: "ii.", title: <>Moves &amp; <em>Relocations</em>.</>, lede: "Structured, low-disruption moves planned with the same rigour we apply to engineering projects.",
            items: ["Move planning and project management", "Furniture and equipment coordination", "IT and connectivity handover coordination", "Post-move settling and snagging"],
            img: "/images/sections/workplace/disciplines-2.webp"
          },
          {
            id: "iii.", title: <>Security &amp; <em>Access</em>.</>, lede: "A safe, well-controlled building integrated with front-of-house and facilities delivery.",
            items: ["Access control system management", "CCTV monitoring and incident review", "Security patrol coordination", "Visitor access and contractor control"],
            img: "/images/sections/workplace/disciplines-3.webp"
          },
          {
            id: "iv.", title: <>Décor, <em>Fit-Out</em> &amp; Furniture.</>, lede: "Transform your spaces with smart design, ergonomic furniture, and high-end finishes.",
            items: ["Workplace concept and layout design", "Finishes selection and specification", "Bespoke furniture procurement", "Coordinated delivery with technical teams"],
            img: "/images/sections/workplace/disciplines-4.webp"
          },
          {
            id: "v.", title: <>Travel <em>Management</em> Solutions.</>, lede: "End-to-end travel support for executives and teams — planned, protected, and stress-free.",
            items: ["Flight & hotel booking (corporate rates)", "Ground transport & airport pickups", "Visa management & documentation", "Logistics coordination with site security"],
            img: "/images/sections/workplace/disciplines-5.webp"
          },
          {
            id: "vi.", title: <>Logistics &amp; <em>Warehousing</em>.</>, lede: "Material and equipment moved efficiently, stored securely, and tracked accurately.",
            items: ["Inventory & inbound goods management", "Internal distribution & shuttle services", "Asset tagging and audit support", "Stock replenishment & document control"],
            img: "/images/sections/workplace/disciplines-6.webp"
          },
          {
            id: "vii.", title: <>Wellbeing &amp; <em>Experience</em>.</>, lede: "Define, implement, and maintain the standards that make your building a place people want to be.",
            items: ["Workplace experience standards", "Wellbeing programme coordination", "Employee environment monitoring", "Continuous improvement feedback"],
            img: "/images/sections/workplace/disciplines-7.webp"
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
                  sizes="(max-width: 1280px) 100vw, 400px"
                  className="object-cover" 
                />
              </div>
            </div>
          </Reveal>
        ))}
      </SectionShell>

      {/* Travel Logistics Section */}
      <section className="relative bg-[#0a0a0a] text-white py-(--rg-section-y) px-(--rg-pad-x) overflow-hidden" data-screen-label="Logistics">
        {/* Abstract Background Texture */}
        <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
          <Image 
            src="/images/sections/workplace/travel-logistics.webp" 
            alt="" 
            fill 
            priority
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
              <DisplayHeading as="h2" size="xl" className="text-white m-0">Seamless arrivals, <em>nothing left to chance</em>.</DisplayHeading>
            </Reveal>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 bg-white/5 p-8 lg:p-12 border border-white/10 backdrop-blur-md">
            <div>
              <p className="text-white/85 text-lg leading-relaxed m-0">
                Our logistics desk doesn&rsquo;t just book travel — it coordinates the full journey. 
                From the moment an executive lands to the moment they walk into the building, 
                our team manages the handover.
              </p>
            </div>
            <ul className="flex flex-col gap-4 list-none p-0 m-0">
              {[
                "Ground transport confirmed",
                "Reception briefed & ready",
                "Meeting room setup complete",
                "VIP protocol activated"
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
      <section className="relative bg-[#0a0a0a] text-white py-(--rg-section-y) px-(--rg-pad-x) overflow-hidden" data-screen-label="Performance">
        {/* Atmospheric Glow */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04)_0%,transparent_70%)] pointer-events-none" />

        <div className="relative z-10 mb-16 text-center">
          <Reveal>
            <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="xl" className="text-white m-0">Productivity is a <em>byproduct</em> of operations.</DisplayHeading>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-white/15">
          {[
            { n: <>01</>, lab: "Single point of contact" },
            { n: <>24<em>/</em>7</>, lab: "Helpdesk availability" },
            { n: <>SL<em>A</em></>, lab: "Tracked & reported" },
            { n: <>100<em>%</em></>, lab: "Visibility into requests" },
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

      {/* Experience & Wellbeing Section */}
      <SectionShell className="pt-24 pb-24 border-t border-rg-line bg-rg-bg-2" data-screen-label="Experience">
        <div className="mb-16 text-center">
          <Reveal>
            <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="xl" className="m-0">Tailored to your <em>operating rhythm</em>.</DisplayHeading>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <div className="flex flex-col gap-8">
              <p className="text-rg-ink-soft text-lg leading-relaxed m-0">
                Programmes are scoped to your headcount, traffic patterns, hours of
                operation, and risk profile. Onboarding starts with a one-week
                observation period — we watch how the workplace really runs before we
                change anything.
              </p>
              <div className="flex flex-col gap-4">
                <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent">Assessment Pillars:</span>
                <ul className="grid grid-cols-2 gap-x-8 gap-y-2 list-none p-0 m-0">
                  {["Headcount Analysis", "Traffic Patterns", "Operational Hours", "Risk Profiling"].map((pill) => (
                    <li key={pill} className="text-rg-ink-soft text-sm flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rg-accent" />
                      {pill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
          <Reveal delay={200} variant="fade">
            <div className="aspect-video relative overflow-hidden shadow-2xl">
              <Image 
                src="/images/sections/workplace/experience-bg.webp"
                alt="Human-centric workplace experience"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </SectionShell>
      <FinalCtaSection 
        title={<>Discuss Workplace <em>Support</em> Services.</>}
        label="— Start with an Assessment"
      />
    </main>
  );
}
