import type { Metadata } from "next";
import Image from "next/image";
import { SectionShell, DisplayHeading, Reveal } from "@/components/public";
import {
  PageHero,
  SplitFeature,
  FeatureGrid,
  CalloutSlab,
  type FeatureItem,
} from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "About | Raymond Gray",
  description:
    "Raymond Gray brings UK-trained engineering discipline together with deep local expertise to redefine facility management in Africa — proactive, accountable, and built to one standard.",
};

const MISSION_VISION: FeatureItem[] = [
  {
    id: "Mission",
    title: "Our Mission. | Raymond Gray",
    desc: "Deliver end-to-end building services — from finishing to full lifecycle management — with uncompromising quality, innovation, and sustainability.",
  },
  {
    id: "Vision",
    title: "Our Vision. | Raymond Gray",
    desc: "Redefine facility management in Africa by providing integrated solutions that enhance safety, efficiency, and workplace experience.",
  },
];

const VALUES = [
  { n: "01", t: "Integrity", d: "Transparent, reliable, and accountable service delivery." },
  { n: "02", t: "Partnership", d: "Long-term collaboration that adds measurable value." },
  { n: "03", t: "Safety First", d: "A zero-accident culture, compliance-led at every site." },
  { n: "04", t: "Sustainability", d: "Recycling, renewables, and eco-conscious practices." },
  { n: "05", t: "Innovation", d: "Smart technologies and energy-efficient solutions." },
];

export default function AboutPage() {
  return (
    <main className="rg-public relative">
      <PageHero
        screenLabel="About"
        image={{ src: "/images/heros/hero-about.webp", alt: "About Raymond Gray" }}
        eyebrow="About Raymond Gray"
        title={<>UK-standard discipline, <em>local</em> expertise.</>}
        lede="Property owners, businesses, and developers in Ghana deserve the same uncompromising standards found in the world's most demanding markets. Raymond Gray was founded to deliver exactly that."
        ctas={[
          { label: "Start a Conversation", href: "/contact", variant: "filled" },
          { label: "Explore Services", href: "/services", variant: "outline" },
        ]}
      />

      <SplitFeature
        screenLabel="Why We Exist"
        eyebrow={<span className="block w-full text-center pl-[0.25em]">Our Philosophy</span>}
        title={<>Not just to fix problems — to <em>prevent</em> them.</>}
        body="We combine UK-trained engineers and finishing specialists with deep local expertise — bringing disciplined, proactive delivery to every site, enhancing asset value and creating outstanding work and living environments."
        image={{ src: "/images/sections/about/origins.webp", alt: "The origins of Raymond Gray" }}
        points={[
          "Not just to fix problems — to prevent them",
          "Not just to maintain your building — to improve it",
          "Not just to manage vendors — to replace them, with one team and one standard",
        ]}
      />

      {/* Two Cultures Section */}
      <section className="relative w-full overflow-hidden pt-20 pb-0" data-screen-label="Standard">
        <div className="max-w-5xl mx-auto px-(--rg-pad-x) text-center mb-10">
          <Reveal>
            <span className="font-mono text-sm tracking-[0.25em] uppercase text-rg-accent block">
              Bridging the Gap
            </span>
          </Reveal>
        </div>

        <div className="relative w-full">
          <Reveal variant="img" className="relative w-full flex flex-col items-center justify-center">
            <Image 
              src="/images/sections/about/twoculturesonestandard.webp" 
              alt="British engineering standard meets Ghanaian installation" 
              width={2400}
              height={1000}
              sizes="100vw"
              className="w-full h-auto object-cover" 
            />
            <div className="absolute inset-0 z-30 flex items-center justify-center text-center px-4">
              <Reveal delay={100}>
                <DisplayHeading as="h2" size="xl" className="m-0 text-white max-w-none! mx-auto drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] max-sm:text-xl! sm:max-md:text-3xl!">
                  Two cultures, <br className="hidden md:block" /><em>one standard</em>.
                </DisplayHeading>
              </Reveal>
            </div>
            
            {/* Curved Transition Bottom */}
            <div className="absolute -bottom-1 left-0 w-full z-40">
              <svg viewBox="0 0 1440 120" className="w-full h-[60px] md:h-auto" preserveAspectRatio="none">
                <path d="M0 120H1440V0C1440 0 1100 120 720 120C340 120 0 0 0 0V120Z" fill="var(--rg-bg)" />
              </svg>
            </div>
          </Reveal>
        </div>
      </section>

      <FeatureGrid
        screenLabel="Mission & Vision"
        variant="muted"
        eyebrow="Mission & Vision"
        title={<>Redefining facility management in <em>Africa</em>.</>}
        items={MISSION_VISION}
        columns={2}
      />

      <SectionShell className="py-(--rg-section-y)" data-screen-label="Values">
        <div className="mb-12 lg:mb-16 max-w-3xl mx-auto text-center">
          <Reveal>
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-rg-accent block w-full text-center pl-[0.25em]">Core Values</span>
          </Reveal>
          <Reveal delay={100}>
            <DisplayHeading as="h2" size="lg" className="m-0 mt-4 mx-auto">
              What we stand <em>for</em>.
            </DisplayHeading>
          </Reveal>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-rg-line">
          {VALUES.map((v, idx) => (
            <Reveal key={v.n} delay={idx * 80} variant="fade">
              <div className="h-full py-8 lg:pr-6 lg:border-r border-b lg:border-b-0 border-rg-line last:border-r-0 group hover:pl-2 transition-all duration-300">
                <span className="font-mono text-xs text-rg-ink-subtle group-hover:text-rg-accent transition-colors">{v.n}</span>
                <DisplayHeading as="h3" size="xs" className="m-0 mt-4 mb-2 group-hover:text-rg-accent-deep transition-colors">
                  {v.t}
                </DisplayHeading>
                <p className="text-sm text-rg-ink-soft">{v.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </SectionShell>

      <CalloutSlab
        screenLabel="Why Raymond Gray"
        eyebrow="Why Raymond Gray"
        title={<>One partner. One contract. One <em>SLA</em>.</>}
        body="We operate your property as an integrated system — applying the same quality framework across every service type, and standing behind the work."
        ctas={[{ label: "Start a Conversation", href: "/contact", variant: "accent" }]}
        checklist={{
          label: "What Sets Us Apart",
          tag: "Our Promise",
          items: [
            "UK-standard discipline, applied in Ghana",
            "One partner, one contract, one SLA framework",
            "60-day workmanship guarantee on every job",
            "Proactive — Asset Health Index and capital planning",
            "Quality Management System with planned audits",
          ],
        }}
      />

      <FinalCtaSection
        title={<>Let&apos;s build something to a higher <em>standard</em>.</>}
        primaryBtn={{ label: "Start a Conversation", href: "/contact" }}
        secondaryBtn={{ label: "Explore Services", href: "/services" }}
      />
    </main>
  );
}
