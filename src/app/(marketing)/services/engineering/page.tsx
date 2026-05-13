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
  title: "Engineering Services | Raymond Gray",
  description: "Engineering-led maintenance and reliability solutions across HVAC, power, water, fire safety, controls, and IT infrastructure managed to UK standards.",
};

export default function TechnicalPage() {
  return (
    <main className="rg-public relative">
      {/* Hero Section */}
      <section className="rg-page-hero" >
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/heros/technical.webp" 
            alt="Engineering & Systems Reliability" 
            fill 
            priority 
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <Reveal variant="line" delay={300}>
          <DisplayHeading as="h1" size="xl">
            Engineering excellence:<br />
            the silent, <em>reliable</em> heartbeat<br />
            of your property.
          </DisplayHeading>
        </Reveal>
        <div className="rg-page-hero-bottom grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-end">
          <Reveal delay={500}>
            <p className="rg-lede">
              Your building&rsquo;s complex systems are its lifeblood. When they fail,
              your business stops. Raymond Gray delivers engineering-led maintenance
              and reliability solutions across HVAC, power, water, fire &amp; life
              safety, controls, and IT infrastructure — managed to UK engineering
              standards as part of our IFM framework.
            </p>
          </Reveal>
          <Reveal delay={600} className="flex justify-start lg:justify-end gap-4">
            <Link href="/discovery" className="rg-btn rg-btn-filled">
              <span>Technical Assessment</span><span>→</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Approach Section */}
      <SectionShell className="pt-0 pb-0!" data-screen-label="Approach">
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
              <DisplayHeading as="h2" size="xl" className="m-0">From reactive faults to <em>risk-based</em> reliability planning.</DisplayHeading>
            </Reveal>
          </div>

        <Reveal delay={100} variant="fade">
          <div className="aspect-21/9 relative overflow-hidden mb-0">
            <Image
              src="/images/sections/technical/approach.webp"
              alt="Engineering workbench showing analogue to digital sensor transition"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        <div className="flex flex-col gap-0 border-t border-rg-line">
          {[
            { from: "Reactive maintenance", to: <>Risk-based <em>reliability planning</em>.</> },
            { from: "Isolated faults", to: <>Asset intelligence and <em>trend-driven</em> improvement.</> },
            { from: "Annual budgets", to: <>3–10 year <em>lifecycle</em> forecasting.</> },
            { from: "Vendor fragmentation", to: <>One <em>governance model</em> and fully auditable reporting.</> },
          ].map((item, idx) => (
            <Reveal key={idx} delay={idx * 100} variant="fade">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1.2fr] py-12 border-b border-rg-line items-center gap-6 md:gap-12">
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute/70 font-bold flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-rg-ink-mute/40" />
                    From
                  </span>
                  <span className="text-lg lg:text-xl text-rg-ink-soft leading-tight">{item.from}</span>
                </div>

                <div className="hidden md:flex items-center justify-center">
                  <div className="w-12 h-px bg-rg-accent/40 relative">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rotate-45 border-t border-r border-rg-accent" />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent font-bold flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-rg-accent" />
                    To
                  </span>
                  <DisplayHeading as="h3" size="md" className="m-0 text-rg-ink leading-tight">{item.to}</DisplayHeading>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SectionShell>

      {/* Core Disciplines Section */}
      <SectionShell className="pt-20 lg:pt-32! pb-0!" data-screen-label="Core Disciplines">
        <div className="mb-16 text-center">
          <Reveal>
            <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4">Service Scope</span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="xl" className="m-0">Six disciplines, <em>one team</em>.</DisplayHeading>
          </Reveal>
        </div>

        {[
          {
            id: "i.", title: <>HVAC &amp; <em>Mechanical</em>.</>, lede: "Optimal climate, air quality, and energy efficiency for every environment — from open-plan offices to precision data rooms.",
            items: ["System design and installation", "Precision cooling for data rooms and server rooms", "Planned preventive maintenance programmes", "Energy retrofits and optimisation initiatives"],
            img: "/images/sections/technical/disciplines-1.webp"
          },
          {
            id: "ii.", title: <>Electrical &amp; <em>Power</em>.</>, lede: "Uninterrupted, safe electricity — the foundation of reliable operations for any corporate or commercial facility.",
            items: ["Generator and power-plant installation and maintenance", "Electrical distribution and LV switchgear", "UPS systems and power quality management", "Lighting design and automation"],
            img: "/images/sections/technical/disciplines-2.webp"
          },
          {
            id: "iii.", title: <>Plumbing &amp; <em>Fire safety</em>.</>, lede: "Reliable water, sanitation, and life-safety infrastructure maintained to code and compliance requirements.",
            items: ["Domestic hot and cold water systems", "Sanitary and drainage systems", "Firefighting systems — sprinklers, hydrants, and suppression", "Water treatment & Legionella management"],
            img: "/images/sections/technical/disciplines-3.webp"
          },
          {
            id: "iv.", title: <>Building <em>automation</em> &amp; controls.</>, lede: "Central control, monitoring, and optimisation — real-time visibility of your building's performance.",
            items: ["BMS installation, integration, and commissioning", "Sustainable-energy monitoring and reporting", "24/7 remote diagnostics and fault detection", "Setpoint management and trend analysis"],
            img: "/images/sections/technical/disciplines-4.webp"
          },
          {
            id: "v.", title: <>IT &amp; <em>data</em> infrastructure.</>, lede: "The digital backbone — keeping your business connected, protected, and performing.",
            items: ["Structured cabling — fibre, CAT6/CAT7", "Data-centre design and infrastructure", "In-house IT support and helpdesk", "Server room and cabinet management"],
            img: "/images/sections/technical/disciplines-5.webp"
          },
          {
            id: "vi.", title: <>HSE &amp; <em>compliance</em>.</>, lede: "Keep your site safe, your people protected, and your compliance status current — always.",
            items: ["Risk assessments and safety policy development", "Staff training and toolbox talks", "Fire compliance, audits, and statutory readiness", "Incident reporting and corrective action management"],
            img: "/images/sections/technical/disciplines-6.webp"
          }
        ].map((disc, idx) => (
          <Reveal key={disc.id} delay={idx * 150} variant="fade">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr_0.8fr] gap-8 lg:gap-20 py-16 border-t border-rg-line last:border-b items-start">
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

      {/* Asset Intelligence Slab */}
      <section className="relative bg-[#0a0a0a] text-white py-(--rg-section-y) px-(--rg-pad-x) grid grid-cols-1 lg:grid-cols-2 gap-16 items-start overflow-hidden" data-screen-label="Resilience">
        {/* Abstract Background Texture */}
        <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
          <Image 
            src="/images/sections/technical/resilience-bg.webp" 
            alt="" 
            fill 
            priority
            sizes="100vw"
            className="object-cover" 
          />
        </div>

        <div className="relative z-10">
          <Reveal>
            <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4">Asset Intelligence</span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="xl" className="text-white mb-8 text-left">We build a living picture of your building&rsquo;s <em>asset health</em>.</DisplayHeading>
            <p className="text-white/80 text-lg leading-relaxed max-w-xl mb-16">
              Giving your finance and leadership teams the data they need to plan capital expenditure confidently.
            </p>
          </Reveal>
        </div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24 bg-white/5 p-8 lg:p-12 border border-white/10 backdrop-blur-md">
          <Reveal delay={200}>
            <div>
              <DisplayHeading as="h3" size="sm" className="text-white mb-8">Asset Health Index <em>(RG)</em></DisplayHeading>
              <ul className="flex flex-col gap-4 list-none p-0 m-0">
                {[
                  "Condition scores by system and asset",
                  "Prioritisation framework for maintenance decisions",
                  "Baseline established at mobilisation",
                  "Updated continuously with every technician visit",
                ].map((item) => (
                  <li key={item} className="flex gap-4 items-baseline text-white/85 text-base leading-relaxed">
                    <span className="text-rg-accent font-mono text-xl">+</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <div>
              <DisplayHeading as="h3" size="sm" className="text-white mb-8">3–10 Year <em>Capital Outlook</em></DisplayHeading>
              <ul className="flex flex-col gap-4 list-none p-0 m-0">
                {[
                  "Planned replacement schedules per asset",
                  "Major works forecasting by system",
                  "Board-ready capital planning format",
                  "Fewer budget surprises, better long-term control",
                ].map((item) => (
                  <li key={item} className="flex gap-4 items-baseline text-white/85 text-base leading-relaxed">
                    <span className="text-rg-accent font-mono text-xl">+</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Capital Projects Section */}
      <SectionShell className="pt-20 pb-16 lg:pb-24" data-screen-label="Capital Projects">
        {/* Abstract Background Texture */}
        <div className="absolute inset-0 z-0 opacity-[0.3] pointer-events-none">
          <Image 
            src="/images/sections/ifm/trace-bg.webp" 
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
              <DisplayHeading as="h2" size="xl" className="m-0">Capital Projects &amp; <em>Consultancy</em>.</DisplayHeading>
              <p className="text-rg-ink-soft text-lg leading-relaxed max-w-3xl mx-auto mt-6">
                Raymond Gray supports lifecycle upgrades, major plant replacements, and building improvement projects — coordinated with live operations to minimise disruption.
              </p>
            </Reveal>
          </div>

        <Reveal delay={100} variant="fade">
          <div className="aspect-21/9 relative overflow-hidden mb-12">
            <Image
              src="/images/sections/technical/capital-projects.webp"
              alt="Architectural scale model with MEP service routes"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        <div className="max-w-3xl mx-auto">
          {[
            { n: "01", t: "Lifecycle planning and capital expenditure forecasting" },
            { n: "02", t: "Design input and technical consultancy" },
            { n: "03", t: "BIM and digital enablement where applicable" },
            { n: "04", t: "Project delivery coordinated with operational teams" },
            { n: "05", t: "Handover documentation and updated asset register on completion" },
          ].map((step, idx) => (
            <Reveal key={step.n} delay={idx * 80} variant="fade">
              <div className="flex flex-col items-center text-center py-10 border-b border-rg-line last:border-0 group">
                <span className="font-mono text-xs text-rg-accent mb-4 group-hover:scale-110 transition-transform">{step.n}</span>
                <DisplayHeading as="h4" size="sm" className="m-0 leading-tight max-w-xl">{step.t}</DisplayHeading>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SectionShell>

      {/* Compliance / Governance Section */}
      <SectionShell className="pt-24 pb-24 border-t border-rg-line bg-rg-bg-2" data-screen-label="Compliance">
        <div className="mb-16 text-center">
          <Reveal>
            <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-4"></span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="xl" className="m-0">Self-delivery, plus a <em>governed partner network</em>.</DisplayHeading>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <div className="flex flex-col gap-8">
              <p className="text-rg-ink-soft text-lg leading-relaxed m-0">
                Raymond Gray leads with self-delivery for core technical services. Where
                specialist trades or certifications are required, we engage a vetted
                partner network — all operating under Raymond Gray&rsquo;s standards, SLAs, permit-to-work
                systems, and safety rules. <em>One governance model</em>, regardless of who
                turns the wrench.
              </p>
              <p className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">
                For vehicle &amp; fleet engineering services, see <Link href="/services/vehicle-repairs" className="text-rg-ink hover:text-rg-accent transition-colors border-b border-rg-line pb-1 ml-2 inline-flex items-center gap-2"><span>06 — EV &amp; Automotive</span><span>→</span></Link>
              </p>
            </div>
          </Reveal>
          <Reveal delay={200} variant="fade">
            <div className="aspect-video relative overflow-hidden shadow-2xl">
              <Image 
                src="/images/sections/technical/governance.webp"
                alt="Governance and Certification standards"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </SectionShell>
      <FinalCtaSection 
        title={<>Discuss Technical <em>Engineering</em> Services.</>}
        label="— Start with an Assessment"
      />
    </main>
  );
}
