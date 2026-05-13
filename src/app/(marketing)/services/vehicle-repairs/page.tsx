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
  title: "Vehicle Repairs & Servicing | Raymond Gray",
  description: "EV sales, electric and ICE vehicle maintenance, fleet management, and charging infrastructure services built on engineering discipline.",
};

export default function EVPage() {
  return (
    <main className="rg-public relative">
      {/* Editorial Hero */}
      <section className="rg-page-hero" >
        <div className="rg-hero-media" aria-hidden="true">
          <Image 
            src="/images/heros/automotive.webp" 
            alt="EV & Automotive Engineering" 
            fill 
            priority 
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <Reveal variant="line" delay={300}>
          <DisplayHeading as="h1" size="xl">
            Mobility,<br />
            engineered for the<br />
            <em>next decade</em>.
          </DisplayHeading>
        </Reveal>
        <div className="rg-page-hero-bottom grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 items-end">
          <Reveal delay={500}>
            <p className="rg-lede">
              From purchasing your next electric vehicle to servicing your entire mixed 
              fleet — ICE (Petrol &amp; Diesel) and EV — under one integrated automotive offering. 
              This is an automotive services programme built on engineering discipline.
            </p>
          </Reveal>
          <Reveal delay={600} className="flex justify-start lg:justify-end gap-4">
            <Link href="/services/vehicle-repairs/book" className="rg-btn rg-btn-filled">
              <span>Book a Service</span><span>→</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Section: Philosophy */}
      <SectionShell className="pt-24 pb-12" data-screen-label="Philosophy">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <span className="font-mono text-[16px] tracking-widest uppercase text-rg-accent block mb-4">— The Philosophy</span>
            <DisplayHeading as="h2" size="lg" className="m-0">This is not a <em>garage</em>.</DisplayHeading>
            <div className="mt-8 flex flex-col gap-8 max-w-5xl">
              <p className="rg-lede m-0">
                It is an automotive services programme — built on the same engineering 
                discipline and PPM infrastructure that manages our clients&rsquo; building systems. 
              </p>
              <p className="text-rg-ink-soft text-base lg:text-lg leading-relaxed m-0">
                Raymond Gray&rsquo;s EV &amp; Automotive Services brings together electric vehicle sales, 
                EV maintenance, traditional ICE vehicle servicing, and complete fleet management under 
                one roof. Whether you are a corporate client or a private individual, you get the same 
                professional standards, documented service records, and one accountable team.
              </p>
            </div>
          </Reveal>

          {/* Overview Pillars (Sync from docs) */}
          <Reveal delay={150}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-rg-line border border-rg-line mt-16">
              {[
                { t: "EV Sales", p: "Independent vehicle sourcing and procurement — any make, matched to your needs and budget" },
                { t: "EV Maintenance", p: "Scheduled PPM, battery health, diagnostics, and responsive repair for all electric vehicles" },
                { t: "ICE Servicing", p: "Traditional vehicle maintenance and repair — heavy and light duty, diagnostics and scheduled servicing" },
                { t: "Fleet Management", p: "GPS tracking, dispatch optimisation, monthly reporting, and IFM-integrated fleet oversight" }
              ].map((p) => (
                <div key={p.t} className="bg-white p-8 flex flex-col gap-4 group hover:bg-rg-ink/2 transition-colors">
                  <span className="font-bold text-base text-rg-ink border-b border-rg-line pb-2 flex items-center justify-between group-hover:text-rg-accent transition-colors">
                    {p.t}
                    <span className="font-mono text-[10px] opacity-40">→</span>
                  </span>
                  <p className="text-rg-ink-soft text-xs leading-relaxed m-0">{p.p}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={100} variant="fade" className="mt-12">
            <div className="aspect-21/9 relative overflow-hidden shadow-sm border border-rg-line">
              <Image src="/images/sections/automotive/charging-bg.webp" alt="" fill sizes="100vw" className="object-cover" />
            </div>
          </Reveal>
        </div>
      </SectionShell>

      {/* Track I: EV Procurement */}
      <SectionShell className="py-24 border-t border-rg-line" data-screen-label="Procurement">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="mb-16">
              <span className="font-mono text-[16px] text-rg-accent font-bold uppercase tracking-[0.2em] mb-4 block">— EV Procurement</span>
              <DisplayHeading as="h3" size="lg" className="m-0 uppercase tracking-tighter max-w-4xl">Independent Advice. <br /><em>Right Vehicle</em>. Seamless Delivery.</DisplayHeading>
              <p className="text-rg-ink-soft text-lg lg:text-xl mt-8 max-w-4xl leading-relaxed">
                We are not tied to any manufacturer or dealer. We work for you — researching, 
                comparing, and sourcing the electric vehicle that best fits your usage, 
                your environment, and your budget. From executive sedans to estate SUVs, 
                utility vehicles to corporate pool cars.
              </p>
            </div>

            <div className="flex justify-between items-end border-b-2 border-rg-ink pb-4 mb-12">
              <span className="font-mono text-[14px] text-rg-ink font-bold uppercase tracking-widest">I. EV Procurement Process</span>
            </div>
          </Reveal>
          
          <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-12 lg:gap-20">
            <div className="flex flex-col gap-6">
              <div className="aspect-4/5 relative overflow-hidden shadow-sm border border-rg-line mt-16">
                <Image 
                  src="/images/sections/automotive/disciplines-1.webp" 
                  alt="Independent EV Sourcing" 
                  fill 
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover" 
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 self-start">
              {[
                { t: "Needs Assessment", p: "Fleet or personal needs assessment — usage patterns, range, charging access, driver profile." },
                { t: "Independent Comparison", p: "Curated vehicle shortlist with honest, independent side-by-side comparison." },
                { t: "Real-World Range Analysis", p: "Real-world range analysis — not manufacturer claims, but your actual driving profile." },
                { t: "Total Cost of Ownership", p: "Total cost of ownership projection — purchase, charging, servicing, and insurance." },
                { t: "Procurement & OEM", p: "Procurement through authorised dealers and OEM programmes." },
                { t: "Price & Incentive Negotiation", p: "Negotiation support for pricing and available incentives." },
                { t: "Delivery & Orientation", p: "Delivery coordination and new-vehicle orientation." },
                { t: "Charging Coordination", p: "Home or workplace charging setup coordination." }
              ].map((item, idx) => (
                <Reveal key={item.t} delay={idx * 50}>
                  <div className="flex flex-col gap-2 group">
                    <span className="font-mono text-[18px] text-rg-accent font-bold uppercase tracking-widest border-b border-rg-line pb-2 mb-2">0{idx + 1}</span>
                    <span className="text-rg-ink font-bold text-base">{item.t}</span>
                    <span className="text-rg-ink-soft text-sm leading-relaxed">{item.p}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </SectionShell>

      {/* Track II: EV Maintenance */}
      <SectionShell className="py-24 border-t border-rg-line" data-screen-label="Maintenance">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="mb-16">
              <span className="font-mono text-[16px] text-rg-accent font-bold uppercase tracking-[0.2em] mb-4 block">— EV Maintenance</span>
              <DisplayHeading as="h3" size="lg" className="m-0 uppercase tracking-tighter max-w-4xl">Scheduled. <br /><em>Documented</em>. Professional.</DisplayHeading>
              <p className="text-rg-ink-soft text-lg lg:text-xl mt-8 max-w-4xl leading-relaxed">
                Your electric vehicle is maintained under a structured Planned Preventive Maintenance programme — 
                with a named Raymond Gray team who know your vehicle, its service history, and how you use it. 
                Every service is documented. Every battery health check is recorded.
              </p>
            </div>

            <div className="flex justify-between items-end border-b-2 border-rg-ink pb-4 mb-12">
              <span className="font-mono text-[14px] text-rg-ink font-bold uppercase tracking-widest">II. EV Maintenance Process</span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-12 lg:gap-16 items-start">
            <Reveal delay={100}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-rg-line border border-rg-line">
                <div className="bg-white p-10 flex flex-col gap-8">
                  <div className="flex items-center gap-4">
                    <span className="w-8 h-8 rounded-full bg-rg-accent text-white flex items-center justify-center font-mono text-xs text-center leading-none">S</span>
                    <DisplayHeading as="h4" size="xs" className="m-0 uppercase tracking-widest text-rg-ink">Scheduled PPM</DisplayHeading>
                  </div>
                  <ul className="flex flex-col gap-3 list-none p-0 m-0">
                    {[
                      "Manufacturer-aligned service intervals",
                      "Battery health check and capacity diagnostic",
                      "Tyre condition, pressure, rotation, and alignment",
                      "Brake inspection — pads, discs, regenerative system",
                      "Charging port and connector integrity check",
                      "Fluid checks — brake fluid, coolant, screen wash",
                      "Software and firmware update coordination",
                      "Annual comprehensive system diagnostic"
                    ].map(item => (
                      <li key={item} className="text-rg-ink-soft text-xs font-mono py-2 border-b border-rg-line-soft last:border-0 flex justify-between group cursor-default">
                        <span>{item}</span>
                        <span className="text-rg-accent opacity-0 group-hover:opacity-100 tracking-tighter transition-opacity">[OK]</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white p-10 flex flex-col gap-8">
                  <div className="flex items-center gap-4">
                    <span className="w-8 h-8 rounded-full bg-rg-ink text-white flex items-center justify-center font-mono text-xs text-center leading-none">R</span>
                    <DisplayHeading as="h4" size="xs" className="m-0 uppercase tracking-widest text-rg-ink">Responsive Support</DisplayHeading>
                  </div>
                  <ul className="flex flex-col gap-3 list-none p-0 m-0">
                    {[
                      "Fault diagnosis and repair",
                      "Warning light investigation and resolution",
                      "Roadside support coordination",
                      "Pre-sale inspection and full service documentation",
                      "Seasonal preparation and long-term storage servicing",
                      "Accident damage assessment and repair coordination",
                      "Vehicle history record maintained per vehicle",
                      "Monthly fleet health summary for corporate clients"
                    ].map(item => (
                      <li key={item} className="text-rg-ink-soft text-xs font-mono py-2 border-b border-rg-line-soft last:border-0 flex justify-between group cursor-default">
                        <span>{item}</span>
                        <span className="text-rg-accent opacity-0 group-hover:opacity-100 tracking-tighter transition-opacity">[Active]</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>

            <Reveal delay={200} variant="fade" className="lg:sticky lg:top-32">
              <div className="flex flex-col gap-6">
                <div className="aspect-4/5 relative overflow-hidden shadow-sm border border-rg-line">
                  <Image 
                    src="/images/sections/automotive/disciplines-2.webp" 
                    alt="EV Scheduled Maintenance" 
                    fill 
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover" 
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </SectionShell>

      {/* Track III: ICE (Internal Combustion Engine) */}
      <SectionShell className="py-24 border-t border-rg-line" data-screen-label="ICE">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="mb-16">
              <span className="font-mono text-[16px] text-rg-accent font-bold uppercase tracking-[0.2em] mb-4 block">— ICE (Internal Combustion Engine)</span>
              <DisplayHeading as="h3" size="lg" className="m-0 uppercase tracking-tighter max-w-4xl">Heavy and <br /><em>Light Duty</em>. Documented.</DisplayHeading>
              <p className="text-rg-ink-soft text-lg lg:text-xl mt-8 max-w-4xl leading-relaxed">
                Not every client is ready to go fully electric — and not every vehicle type 
                has an EV equivalent yet. Raymond Gray&rsquo;s automotive team services and maintains 
                all traditional Internal Combustion Engine (Petrol &amp; Diesel) vehicles to the 
                same documented standards as our EV programme.
              </p>
            </div>

            <div className="flex justify-between items-end border-b-2 border-rg-ink pb-4 mb-12">
              <span className="font-mono text-[14px] text-rg-ink font-bold uppercase tracking-widest">III. ICE Servicing Protocol</span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-12 lg:gap-20 items-start">
            <div className="flex flex-col gap-6">
              <div className="aspect-video lg:aspect-square relative overflow-hidden shadow-sm border border-rg-line mt-16">
                <Image 
                  src="/images/sections/automotive/disciplines-3.webp" 
                  alt="Traditional ICE Maintenance" 
                  fill 
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover" 
                />
              </div>
              <p className="text-rg-ink-soft text-sm leading-relaxed m-0 italic">
                &ldquo;One team manages your entire fleet, regardless of fuel type. Petrol, Diesel, Heavy Duty, or Light Duty.&rdquo;
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8">
              {[
                { t: "Scheduled Servicing", p: "Scheduled servicing — oil, filters, belts, plugs, brake fluid." },
                { t: "Diagnostics & Faults", p: "Diagnostics and fault investigation — computerised and mechanical." },
                { t: "Brake System Service", p: "Brake system service — pads, discs, callipers, handbrake." },
                { t: "Suspension & Steering", p: "Suspension, steering, and drivetrain maintenance." },
                { t: "Exhaust & Emissions", p: "Exhaust and emissions system servicing." },
                { t: "Electrical Systems", p: "Electrical and battery system diagnostics." },
                { t: "Vehicle Inspection", p: "Pre-purchase and pre-lease vehicle inspection with written report." },
                { t: "Heavy Duty Support", p: "Heavy duty vehicle maintenance — commercial vehicles, vans, trucks." }
              ].map((item, idx) => (
                <Reveal key={item.t} delay={idx * 50}>
                  <div className="flex flex-col gap-2">
                    <span className="font-mono text-[18px] text-rg-accent font-bold uppercase tracking-widest border-b border-rg-line pb-2 mb-2">0{idx + 1}</span>
                    <span className="text-rg-ink font-bold text-base">{item.t}</span>
                    <span className="text-rg-ink-soft text-sm leading-relaxed">{item.p}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </SectionShell>

      {/* Track IV: Fleet Management */}
      <SectionShell className="py-24 border-t border-rg-line" data-screen-label="Fleet">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="mb-16">
              <span className="font-mono text-[16px] text-rg-accent font-bold uppercase tracking-[0.2em] mb-4 block">— Fleet Management &amp; Oversight</span>
              <DisplayHeading as="h3" size="lg" className="m-0 uppercase tracking-tighter max-w-4xl">Visibility. <br /><em>Control</em>. Optimised Operations.</DisplayHeading>
              <p className="text-rg-ink-soft text-lg lg:text-xl mt-8 max-w-4xl leading-relaxed">
                For corporate clients managing multiple vehicles, Raymond Gray provides a 
                fleet management overlay that gives you real-time visibility, predictive 
                maintenance scheduling, and full operational reporting — integrated into 
                your IFM account or managed as a standalone service.
              </p>
            </div>

            <div className="flex justify-between items-end border-b-2 border-rg-ink pb-4 mb-12">
              <span className="font-mono text-[14px] text-rg-ink font-bold uppercase tracking-widest">IV. Fleet Management Protocol</span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10">
              {[
                { t: "GPS Tracking", p: "GPS-enabled fleet tracking — real-time location and journey logging." },
                { t: "Logistics Optimisation", p: "Dispatch and logistics optimisation — route efficiency and vehicle utilisation." },
                { t: "Maintenance Calendars", p: "Maintenance scheduling and PPM calendar management across all vehicles." },
                { t: "Infrastructure Ops", p: "Charging infrastructure management for EV fleet." },
                { t: "Energy Costing", p: "Fleet fuel and energy cost reporting — ICE and EV." },
                { t: "Driver Behaviour", p: "Driver behaviour monitoring and reporting (where applicable)." },
                { t: "Monthly Metrics", p: "Monthly fleet management report — utilisation, costs, maintenance status." },
                { t: "IFM Integration", p: "IFM integration — fleet KPIs included in building management monthly report." }
              ].map((item, idx) => (
                <Reveal key={item.t} delay={idx * 50}>
                  <div className="flex flex-col gap-2">
                    <span className="font-mono text-[18px] text-rg-accent font-bold uppercase tracking-widest border-b border-rg-line pb-2 mb-2">0{idx + 1}</span>
                    <span className="text-rg-ink font-bold text-base">{item.t}</span>
                    <span className="text-rg-ink-soft text-sm leading-relaxed">{item.p}</span>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={200} variant="fade" className="lg:sticky lg:top-32">
              <div className="flex flex-col gap-6">
                <div className="aspect-video relative overflow-hidden shadow-sm border border-rg-line mt-12">
                  <Image 
                    src="/images/sections/automotive/fleet-dashboard.webp" 
                    alt="Fleet Management Dashboard" 
                    fill 
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover" 
                  />
                </div>
                <div className="p-8 bg-slate-950 text-white font-mono text-[10px] uppercase tracking-widest flex flex-col gap-4">
                  <span className="text-rg-accent border-b border-white/10 pb-2 flex justify-between">
                    <span>Telemetry Status</span>
                    <span>[Online]</span>
                  </span>
                  <span className="flex justify-between">
                    <span>Reporting Cycle</span>
                    <span>30 Days / IFM</span>
                  </span>
                  <span className="flex justify-between">
                    <span>Asset Integration</span>
                    <span>ICE + EV Mixed</span>
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </SectionShell>

      {/* Track V: Infrastructure Strategy */}
      <SectionShell className="py-24 border-t border-rg-line" data-screen-label="Infrastructure">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="mb-16">
              <span className="font-mono text-[16px] text-rg-accent font-bold uppercase tracking-[0.2em] mb-4 block">— Infrastructure Strategy</span>
              <DisplayHeading as="h3" size="lg" className="m-0 uppercase tracking-tighter max-w-4xl">Charging. <br /><em>Smart Load</em>. Site Readiness.</DisplayHeading>
              <p className="text-rg-ink-soft text-lg lg:text-xl mt-8 max-w-4xl leading-relaxed">
                The right vehicle without the right charging infrastructure is an incomplete solution. 
                We assess your sites and coordinate installation through accredited partners.
              </p>
            </div>

            <div className="flex justify-between items-end border-b-2 border-rg-ink pb-4 mb-12">
              <span className="font-mono text-[14px] text-rg-ink font-bold uppercase tracking-widest">V. Charging Infrastructure Protocol</span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-12 lg:gap-16 items-start">
            <div className="flex flex-col gap-4">
              {[
                { t: "Site Assessment", p: "Site charging assessment — power availability, parking layout, vehicle count." },
                { t: "Charger Type", p: "Charger type specification — AC standard or DC rapid charging." },
                { t: "Smart Load Design", p: "Smart charging system design — load management and off-peak scheduling." },
                { t: "Installation Partners", p: "Installation coordination through accredited charger partners." },
                { t: "Ongoing Upkeep", p: "Ongoing maintenance and fault management of charging infrastructure." }
              ].map((item, idx) => (
                <Reveal key={item.t} delay={idx * 50}>
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_2.5fr] gap-4 md:gap-12 p-8 bg-rg-ink/2 border border-rg-line hover:bg-white hover:shadow-xl transition-all duration-500 cursor-default group">
                    <span className="text-rg-ink font-mono text-[10px] uppercase tracking-widest font-bold border-l-2 border-rg-accent pl-4">{item.t}</span>
                    <span className="text-rg-ink-soft text-sm leading-relaxed group-hover:text-rg-ink transition-colors">{item.p}</span>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={200} variant="fade" className="lg:sticky lg:top-32">
              <div className="flex flex-col gap-6">
                <div className="aspect-square relative overflow-hidden shadow-sm border border-rg-line">
                  <Image 
                    src="/images/sections/automotive/disciplines-4.webp" 
                    alt="EV Charging Infrastructure Setup" 
                    fill 
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover" 
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </SectionShell>

      {/* Sectors Section */}
      <SectionShell className="pt-24 pb-24 border-t border-rg-line bg-rg-ink/2" data-screen-label="Sectors">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">
          <Reveal>
            <div className="flex flex-col gap-6">
              <span className="font-mono text-[20px] text-rg-accent font-bold uppercase tracking-widest border-b border-rg-line pb-2 mb-2">— Corporate &amp; Commercial</span>
              <ul className="flex flex-col gap-3 list-none p-0 m-0">
                {[
                  "Companies managing mixed ICE and EV fleets",
                  "Organisations transitioning fleet to electric",
                  "IFM clients integrating fleet into one management model",
                  "Logistics and dispatch operations requiring fleet oversight",
                  "Organisations with ESG and carbon-reduction commitments"
                ].map(li => (
                  <li key={li} className="text-rg-ink-soft text-sm flex gap-3 items-start leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-rg-accent/60 mt-1.5" />
                    <span>{li}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="flex flex-col gap-6">
              <span className="font-mono text-[20px] text-rg-accent font-bold uppercase tracking-widest border-b border-rg-line pb-2 mb-2">— Private &amp; Individual</span>
              <ul className="flex flex-col gap-3 list-none p-0 m-0">
                {[
                  "Individuals purchasing a first or next EV",
                  "Private clients wanting professional vehicle maintenance",
                  "High-net-worth clients seeking end-to-end vehicle management",
                  "Residential estate clients managing shared or security vehicles",
                  "Anyone who wants expert advice — not a sales pitch"
                ].map(li => (
                  <li key={li} className="text-rg-ink-soft text-sm flex gap-3 items-start leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-rg-accent/60 mt-1.5" />
                    <span>{li}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </SectionShell>

      {/* IFM Integration Advantage */}
      <section className="py-24 border-t border-rg-line bg-slate-950 text-white overflow-hidden relative" data-screen-label="IFM">
        <div className="max-w-5xl mx-auto px-(--rg-pad-x) relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <Reveal>
              <div className="flex flex-col gap-6">
                <span className="font-mono text-rg-accent text-[10px] uppercase tracking-widest block">— Fleet as Part of Your IFM</span>
                <DisplayHeading as="h2" size="lg" className="text-white m-0">One Partner for <em>Building and Fleet</em>.</DisplayHeading>
                <p className="text-white/70 text-lg leading-relaxed m-0">
                  For organisations already using Raymond Gray&rsquo;s IFM services, EV &amp; Automotive Services 
                  integrates into the same account management structure, reporting pack, and helpdesk. 
                  Fleet KPIs sit alongside building KPIs in one monthly report.
                </p>
              </div>
            </Reveal>
            
            <Reveal delay={200}>
              <div className="p-10 bg-white/5 border border-white/10 flex flex-col gap-8 relative group">
                {/* Technical Accent */}
                <div className="absolute top-0 right-0 p-4 font-mono text-[8px] text-white/20 uppercase tracking-[0.3em]">Protocol.IFM-Sync</div>
                
                <p className="text-white text-base leading-relaxed m-0 italic">
                  &ldquo;One call handles a building fault or a fleet issue. No additional vendor. 
                  No additional management overhead. One partner. One standard.&rdquo;
                </p>
                <div className="flex items-center gap-4 pt-4 border-t border-white/10">
                  <div className="w-1.5 h-1.5 rounded-full bg-rg-accent" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-rg-accent">Integrated Services Protocol</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <FinalCtaSection 
        title={<>Discuss EV &amp; <em>Automotive</em> Services.</>}
        label="— Start with an Assessment"
        primaryBtn={{
          label: "Book Automotive Service",
          href: "/services/vehicle-repairs/book"
        }}
        secondaryBtn={{
          label: "Email Automotive Team",
          href: "mailto:automechanic@raymond-gray.org"
        }}
      />
    </main>
  );
}
