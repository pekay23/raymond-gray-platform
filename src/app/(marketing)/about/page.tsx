

import Image from "next/image";
import Link from "next/link";
import { 
  SectionShell, 
  DisplayHeading, 
  Reveal 
} from "@/components/public";

export default function AboutPage() {
  return (
    <main className="rg-public relative">
      {/* Hero Section */}
      <section className="rg-page-hero" data-screen-label="About">
        <div className="rg-hero-media" aria-hidden="true">
          <Reveal variant="img" className="h-full w-full">
            <Image 
              src="/images/heros/hero-about.webp" 
              alt="Raymond Gray Team & Office" 
              fill 
              priority 
              sizes="100vw"
              className="object-cover"
            />
          </Reveal>
        </div>
        <Reveal variant="line" delay={300}>
          <DisplayHeading as="h1" size="xl">
            British engineering.<br />
            <em className="italic-font font-light">African</em> ambition.<br />
            Built carefully.
          </DisplayHeading>
        </Reveal>
        <div className="rg-page-hero-bottom">
          <Reveal delay={500}>
            <p className="rg-lede">
              Raymond Gray was founded on a powerful principle: property owners and developers in Ghana deserve the same uncompromising standards found in the world&apos;s most demanding markets. We deliver Integrated Facility Management, technical engineering, and bespoke projects to a carefully chosen group of clients with a disciplined, proactive approach that enhances asset value and ensures operational resilience.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Spacer / Blend Section */}
      <div className="relative h-12 lg:h-14 bg-[#eef0f1] w-full">
        <div className="absolute inset-0 bg-linear-to-b from-(--rg-bg) to-transparent z-10 pointer-events-none" />
      </div>

      {/* Origins Banner */}
      <section className="relative overflow-hidden py-32 lg:py-48 px-(--rg-pad-x) text-rg-ink flex flex-col items-center justify-center text-center bg-[#eef0f1]" data-screen-label="Origins">

        <Reveal variant="img" delay={0} className="absolute inset-0 z-0 h-full w-full">
          <Image
            src="/images/sections/about/twoculturesonestandard.webp"
            alt="British engineering standard meets Ghanaian installation"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </Reveal>

        <div className="relative z-10 max-w-4xl mx-auto">
          <Reveal>
            <DisplayHeading as="h2" size="xl" className="m-0 text-rg-ink">
              Two cultures, <em>one standard</em>.
            </DisplayHeading>
          </Reveal>
        </div>
      </section>

      {/* Origins Detail */}
      <SectionShell padded={false} className="px-(--rg-pad-x) pt-4 pb-20 lg:pt-20 lg:pb-32">
        <Reveal delay={100}>
          <span className="font-mono text-lg tracking-[0.2em] uppercase text-rg-ink-mute block mb-8 lg:mb-12 text-center">Our Origins</span>
        </Reveal>
        <Reveal delay={200}>
          <div className="rg-split grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 max-w-5xl mx-auto mb-20 lg:mb-32">
            <div className="space-y-8">
              <p className="text-rg-ink-soft text-xl leading-relaxed">
                Our roots are in the UK building industry&apos;s rigorous standards. That discipline — precision, accountability, and long-term thinking — shapes how we deliver in Ghana. We were founded on a simple observation: the best facilities operations in the UK have a quiet rigour — clear standards, audited delivery, and full reporting transparency.
              </p>
              <p className="text-rg-ink-soft text-xl leading-relaxed">
                Many West African markets ask for that same standard but rarely receive it from a domestic operator. Raymond Gray closes that gap. With UK-trained engineers and finishing specialists, we bring a disciplined, proactive approach to every project — creating outstanding work and living environments.
              </p>
            </div>
            <div className="space-y-8">
              <p className="text-rg-ink-soft text-xl leading-relaxed">
                We combine proven, high-quality execution using international best practice with deep local expertise. Our leadership and operating model are rooted in UK engineering practice. Our delivery teams, supply chains, and field knowledge are local.
              </p>
              <p className="text-rg-ink-soft text-xl leading-relaxed">
                The result is a company that can hold its own against any international FM provider while understanding the context, relationships, and realities of operating in Ghana. The combination is deliberate. The outcome is consistent.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={300}>
          <div className="max-w-4xl mx-auto text-center border-t border-rg-line pt-20">
            <DisplayHeading as="h3" size="sm" className="mb-8">The Proactive Shift</DisplayHeading>
            <p className="text-2xl text-rg-ink italic-font leading-relaxed mb-8">
              "We built Raymond Gray to be the partner you can rely on. Not just to fix problems when they arise, but to prevent them. Not just to maintain your building, but to improve it. Not just to manage vendors, but to replace them — with one team, one standard, and one accountable relationship."
            </p>
          </div>
        </Reveal>
      </SectionShell>

      {/* Mission & Vision Section */}
      <section className="bg-rg-bg-2 py-24 lg:py-32 border-t border-rg-line" data-screen-label="Mission">
        <div className="max-w-5xl mx-auto px-(--rg-pad-x)">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32">
            <Reveal>
              <div className="space-y-6">
                <span className="font-mono text-xs tracking-widest uppercase text-rg-accent">Our Mission</span>
                <DisplayHeading as="h3" size="md">End-to-end <em>excellence</em>.</DisplayHeading>
                <p className="text-lg text-rg-ink-soft leading-relaxed">
                  To deliver end-to-end building services — from finishing to full lifecycle management — with uncompromising quality, innovation, and sustainability.
                </p>
              </div>
            </Reveal>
            <Reveal delay={200}>
              <div className="space-y-6">
                <span className="font-mono text-xs tracking-widest uppercase text-rg-accent">Our Vision</span>
                <DisplayHeading as="h3" size="md">Redefining the <em>standard</em>.</DisplayHeading>
                <p className="text-lg text-rg-ink-soft leading-relaxed">
                  To redefine facility management in Africa by providing integrated solutions that enhance safety, efficiency, and workplace experience.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Delivery Model Section */}
      <section className="bg-white py-16 lg:py-24 px-(--rg-pad-x) border-t border-rg-line" data-screen-label="Delivery Model">
        <div className="max-w-5xl mx-auto text-center">
          <Reveal>
            <span className="font-mono text-lg tracking-[0.2em] uppercase text-rg-accent block mb-6">— Our Framework</span>
            <DisplayHeading as="h2" size="lg" className="mb-24 lg:mb-32 mx-auto max-w-none!">Integrated <em>Expertise</em>.</DisplayHeading>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 text-left pt-8 lg:pt-16 border-t border-rg-line">
            <Reveal delay={200}>
              <div className="space-y-10">
                <div className="pb-8 border-b border-rg-line">
                  <DisplayHeading as="h3" size="sm" className="mb-4">Integrated Facility Management</DisplayHeading>
                  <p className="text-rg-ink-soft">Full-lifecycle oversight of your building assets.</p>
                </div>
                <ul className="space-y-6">
                  {[
                    ["Technical Services", "Engineering reliability, compliance, and lifecycle management."],
                    ["Workplace Support", "Experience, space planning, travel, and operational flow."],
                    ["Hospitality & Housekeeping", "Presentation, hygiene, catering, and client hosting."],
                  ].map(([title, desc]) => (
                    <li key={title} className="group">
                      <p className="font-bold text-rg-ink mb-1 group-hover:text-rg-accent transition-colors">{title}</p>
                      <p className="text-sm text-rg-ink-soft">{desc}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={400}>
              <div className="space-y-10">
                <div className="pb-8 border-b border-rg-line">
                  <DisplayHeading as="h3" size="sm" className="mb-4">Specialist & EV Services</DisplayHeading>
                  <p className="text-rg-ink-soft">By Invitation. By Design. By Exception.</p>
                </div>
                <ul className="space-y-6">
                  {[
                    ["EV Services", "Vehicle sales, fleet maintenance, and charging infrastructure."],
                    ["Construction Finishing & Interiors", "Concept to completion, delivered to UK standards."],
                    ["BUILD MY HOME FOR ME®", "Trademarked phased homebuilding."],
                    ["Residential FM", "Estate and apartment management."],
                  ].map(([title, desc]) => (
                    <li key={title} className="group">
                      <p className="font-bold text-rg-ink mb-1 group-hover:text-rg-accent transition-colors">{title}</p>
                      <p className="text-sm text-rg-ink-soft">{desc}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Principles Section (Inverted) */}
      <section className="relative overflow-hidden py-(--rg-section-y) px-(--rg-pad-x)" data-screen-label="Principles">
        <Reveal variant="img" delay={0} className="absolute inset-0 z-0 h-full w-full">
          <Image
            src="/images/sections/about/rg-standard.webp"
            alt="Raymond Gray Standard"
            fill
            sizes="100vw"
            className="object-cover"
          />
        </Reveal>
        <div className="absolute inset-0 bg-slate-900/80 z-1" />

        <div className="relative z-10 max-w-5xl mx-auto text-center mb-20">
          <Reveal>
            <span className="font-mono text-lg tracking-widest uppercase text-white block mb-6">The RG Standard</span>
            <DisplayHeading as="h2" size="lg" className="text-white m-0 max-w-none! mx-auto">Four <em>commitments </em> we will not bend.</DisplayHeading>
          </Reveal>
        </div>

        <div className="relative z-10 -mx-(--rg-pad-x) px-(--rg-pad-x) border-t border-white/15">
          <div className="max-w-5xl mx-auto">
            {[
              { id: "01", text: <>Self-deliver wherever <em>quality</em> demands it.</> },
              { id: "02", text: <>Govern partners to the <em>same</em> rules as ourselves.</> },
              { id: "03", text: <>Report <em>everything</em>, openly, in writing.</> },
              { id: "04", text: <>Take on <em>fewer</em> clients, look after them better.</> },
            ].map((principle, idx) => (
              <Reveal key={principle.id} delay={idx * 100} variant="fade">
                <div className="grid grid-cols-[80px_1fr] items-center py-10 border-b border-white/15 hover:px-8 transition-all duration-300 group cursor-default">
                  <span className="font-mono text-[11px] tracking-widest text-white/50 uppercase">
                    {principle.id} <span className="text-rg-accent ml-2 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  </span>
                  <DisplayHeading as="h3" size="md" className="text-white m-0 font-light group-hover:text-white/90 transition-colors duration-300">
                    {principle.text}
                  </DisplayHeading>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Values & Quality Section */}
      <section className="bg-(--rg-bg) py-24 lg:py-40 px-(--rg-pad-x)" data-screen-label="Values">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-20">
            {/* Left: Values List */}
            <div>
              <Reveal>
                <span className="font-mono text-lg tracking-[0.2em] uppercase text-rg-accent block mb-6"> Core Values</span>
                <DisplayHeading as="h2" size="md" className="mb-0">The values that <em>govern</em> us.</DisplayHeading>
              </Reveal>
              <div className="space-y-10 pt-6 lg:pt-10">
                {[
                  ["Integrity", "Transparent, reliable, and accountable service delivery."],
                  ["Partnership", "Long-term collaboration that adds measurable value to your operations."],
                  ["Safety First", "Zero accident culture, compliance-led operations at every site."],
                  ["Sustainability", "Recycling, renewables, and eco-conscious practices across all service lines."],
                  ["Innovation", "Smart technologies and energy-efficient solutions that keep your building performing."],
                ].map(([title, desc], i) => (
                  <Reveal key={title} delay={i * 50}>
                    <div className="group">
                      <div className="flex items-center gap-3 mb-2">
                        <svg className="w-3.5 h-3.5 text-rg-accent group-hover:scale-125 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        <p className="font-mono text-[11px] tracking-widest uppercase text-rg-ink-mute group-hover:text-rg-accent transition-colors">{title}</p>
                      </div>
                      <p className="text-rg-ink-soft group-hover:text-rg-ink transition-colors pl-6.5">{desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Right: Quality Commitment Card */}
            <Reveal delay={300}>
              <div className="bg-white p-12 lg:p-16 border border-rg-line relative overflow-hidden h-full flex flex-col justify-center">
                <div className="relative z-10">
                  <span className="font-mono text-[10px] tracking-widest uppercase text-rg-accent block mb-8">Authority Statement</span>
                  <DisplayHeading as="h3" size="sm" className="mb-8">Our Quality <em>Commitment</em>.</DisplayHeading>
                  <p className="text-xl text-rg-ink-soft leading-relaxed mb-10">
                    To reinforce quality standards, Raymond Gray operates a Quality Management System that reviews quality objectives across all service areas. Effectiveness is monitored through planned audits and management reviews, with effective corrective and preventive action implemented swiftly.
                  </p>
                  <p className="text-lg text-rg-ink-soft leading-relaxed mb-10 border-l-2 border-rg-accent/30 pl-6 italic-font">
                    "Every task is logged, tracked, and verified. Every audit finding generates an action. Every management review produces a documented outcome."
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-rg-line">
                    <div>
                      <p className="font-mono text-[10px] uppercase text-rg-accent mb-2">Verified</p>
                      <p className="text-xs text-rg-ink-mute uppercase tracking-widest">Every Task Logged</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase text-rg-accent mb-2">Monitored</p>
                      <p className="text-xs text-rg-ink-mute uppercase tracking-widest">Planned Audits</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase text-rg-accent mb-2">Resolved</p>
                      <p className="text-xs text-rg-ink-mute uppercase tracking-widest">Swift Action</p>
                    </div>
                  </div>
                </div>
                {/* Subtle technical overlay */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-rg-accent/5 rounded-full -mr-16 -mt-16 blur-3xl" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>


      {/* Engagement Section */}
      <section className="relative" data-screen-label="How We Engage">
        {/* Blue Header Part (Continues the Principles pattern) */}
        <div className="relative pt-16 pb-24 lg:pt-24 lg:pb-40 bg-slate-900 overflow-hidden">
          <Reveal variant="img" delay={0} className="absolute inset-0 z-0 h-full w-full">
            <Image
              src="/images/sections/about/rg-standard.webp"
              alt="Blue pattern background"
              fill
              className="object-cover scale-110 transition-transform duration-1000 ease-out brightness-125 contrast-125"
            />
          </Reveal>
          {/* Lighter overlay to let patterns shine through */}
          <div className="absolute inset-0 bg-slate-900/20 z-1" />
          
          <div className="relative z-10 max-w-4xl mx-auto px-(--rg-pad-x) text-center">
            <Reveal>
              <span className="font-mono text-lg tracking-widest uppercase text-white block mb-0">Engagement Process</span>
            </Reveal>
          </div>

          {/* SVG Curve at the bottom (Transitions Blue to White) */}
          <div className="absolute bottom-0 left-0 w-full leading-none z-10 translate-y-px">
            <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
              <path d="M0 120H1440V0C1440 0 1100 120 720 120C340 120 0 0 0 0V120Z" fill="var(--rg-bg)" />
            </svg>
          </div>
        </div>

        {/* White Content Part */}
        <div className="bg-(--rg-bg) pt-20 lg:pt-32 pb-20 lg:pb-32 px-(--rg-pad-x) mt-0">
          <div className="max-w-4xl mx-auto text-center mb-20">
            <Reveal delay={100}>
              <DisplayHeading as="h2" size="xl" className="m-0 text-rg-ink max-w-none! mx-auto">
                From first <em>conversation</em><br />to mobilisation.
              </DisplayHeading>
            </Reveal>
          </div>

          <div className="max-w-4xl mx-auto">
            {[
              "We acknowledge your enquiry within one working day.",
              "A senior Raymond Gray team member contacts you to understand your requirements.",
              "We schedule a site visit or discovery meeting (for larger scopes).",
              "We prepare and present a tailored proposal with full transparency on scope, team, SLAs, and pricing.",
              "On agreement, we confirm mobilisation dates and begin the structured onboarding process.",
            ].map((step, idx) => (
              <Reveal key={idx} delay={idx * 100} variant="fade">
                <div className="flex gap-10 py-10 border-b border-rg-line last:border-0 items-start group hover:px-6 transition-all duration-300 cursor-default">
                  <span className="font-mono text-rg-accent font-bold text-xl leading-none pt-1">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <DisplayHeading as="h4" size="sm" className="m-0 leading-tight text-rg-ink-soft group-hover:text-rg-ink transition-colors duration-300">
                    {step}
                  </DisplayHeading>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="bg-slate-900 text-white py-32 lg:py-48 px-(--rg-pad-x) relative overflow-hidden" data-screen-label="Contact" id="contact">
        {/* Subtle Background Texture */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <Image 
            src="/images/sections/about/rg-standard.webp" 
            alt="" 
            fill 
            className="object-cover grayscale" 
          />
        </div>
        
        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="mb-20">
            <Reveal>
              <span className="font-mono text-xs tracking-[0.2em] uppercase text-rg-accent block mb-6">— Get in Touch</span>
              <DisplayHeading as="h2" size="lg" className="text-white m-0">Speak to a <em>senior team member</em>.</DisplayHeading>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32">
            {/* Left Column: Physical HQ */}
            <Reveal delay={200}>
              <div className="border-l border-white/15 pl-10">
                <p className="font-mono text-[10px] tracking-widest uppercase text-white/50 mb-6">Headquarters — Accra, Ghana</p>
                <DisplayHeading as="h3" size="sm" className="text-white mb-6">
                  Raymond Gray Facilities<br />& Engineering
                </DisplayHeading>
                <p className="text-lg text-white/70 leading-relaxed max-w-[30ch]">
                  [Street Address]<br />
                  [Area/Neighborhood]<br />
                  Accra, Ghana
                </p>
                <div className="mt-12 flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-rg-accent animate-pulse" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-rg-accent">Office Hours: 08:00 — 17:00 GMT</span>
                </div>
              </div>
            </Reveal>

            {/* Right Column: Digital Hub */}
            <div className="flex flex-col gap-4">
              <Reveal delay={400}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: "Integrated FM", email: "hello@raymond-gray.com" },
                    { label: "Building Maintenance", email: "buildmaint@raymond-gray.com" },
                    { label: "Engineering", email: "engineering@raymond-gray.com" },
                    { label: "Emergency Repairs", email: "repairs@raymond-gray.com" },
                    { label: "Interiors & Finishing", email: "interiors@raymond-gray.com" },
                    { label: "Build My Home For Me®", email: "interiors@raymond-gray.com" },
                    { label: "Fleet & Auto", email: "auto@raymond-gray.com" },
                    { label: "EV Services", email: "auto@raymond-gray.com" },
                    { label: "Real Estate", email: "realestate@raymond-gray.com" },
                  ].map((item, idx) => (
                    <a key={idx} href={`mailto:${item.email}`} className="group flex justify-between items-center p-5 border border-white/10 hover:border-rg-accent/50 transition-all bg-white/3 hover:bg-white/6">
                      <div>
                        <p className="font-mono text-[9px] tracking-widest uppercase text-white/40 group-hover:text-rg-accent mb-1">{item.label}</p>
                        <p className="text-sm text-white/80 group-hover:text-white">{item.email}</p>
                      </div>
                      <span className="text-white/20 group-hover:text-rg-accent transition-all text-xs">→</span>
                    </a>
                  ))}
                </div>
              </Reveal>
              
              <Reveal delay={700}>
                <div className="mt-6 flex items-center gap-3 px-2 border-t border-white/10 pt-6">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">
                    Response Guarantee: <span className="text-rg-accent">Within 24 hours</span>
                  </span>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
