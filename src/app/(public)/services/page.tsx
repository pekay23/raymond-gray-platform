import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SectionShell, DisplayHeading, Reveal } from "@/components/public";
import { PageHero } from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "Services | Raymond Gray",
  description:
    "Raymond Gray's full service catalogue — integrated facility management, technical services, workplace support, hospitality, EV & automotive, and specialist & bespoke work, under one disciplined operating model.",
};

const SERVICES: { num: string; title: string; desc: string; img: string; href: string }[] = [
  { num: "01", title: "Integrated Facility Management", desc: "One SLA, one helpdesk, one report across technical, workplace, and hospitality services.", img: "/images/services/card-ifm.webp", href: "/services/ifm" },
  { num: "02", title: "Technical Services", desc: "Engineering-led maintenance, compliance, asset health, and lifecycle planning.", img: "/images/services/card-technical.webp", href: "/services/engineering" },
  { num: "03", title: "Workplace Support", desc: "Experience, space planning, travel, front-of-house, moves, security, and operational flow.", img: "/images/services/workplace-1.webp", href: "/services/workplace" },
  { num: "04", title: "Hospitality & Housekeeping", desc: "Presentation, hygiene, catering, boardroom support, events, waste, and grounds.", img: "/images/new images/womandressingabed.webp", href: "/services/hospitality" },
  { num: "05", title: "EV & Automotive", desc: "EV sales, mixed-fleet maintenance, charging infrastructure, and fleet management.", img: "/images/services/ev-portrait.webp", href: "/services/vehicle-repairs" },
  { num: "06", title: "Residential Facility Management", desc: "Structured management for estates, apartments, company residences, and premium homes.", img: "/images/womancleaning.webp", href: "/services/residential" },
  { num: "07", title: "Specialist & Bespoke", desc: "Construction finishing, BUILD MY HOME FOR ME®, and bespoke project management.", img: "/images/heros/hero-specialist.webp", href: "/services/specialist" },
];

export default function ServicesPage() {
  return (
    <main className="rg-public relative">
      <PageHero
        screenLabel="Services"
        image={{ src: "/images/heros/hero-services-index.webp", alt: "Raymond Gray service catalogue" }}
        eyebrow="The Service Catalogue"
        title={<>A service catalogue, <em>integrated</em>.</>}
        lede="Building systems, workplace operations, hospitality, automotive, and bespoke residential work — brought under one disciplined operating model."
        ctas={[
          { label: "Pre-Mobilisation Form", href: "/discovery", variant: "filled" },
          { label: "Schedule Assessment", href: "/contact", variant: "outline" },
        ]}
      />

      <SectionShell className="py-(--rg-section-y)" data-screen-label="Core Services">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {SERVICES.map((s, idx) => (
            <Reveal key={s.title} delay={idx * 80} variant="fade">
              <Link href={s.href} className="group block">
                <div className="relative aspect-4/3 overflow-hidden rounded-sm bg-rg-bg-3 mb-5">
                  <Image
                    src={s.img}
                    alt={s.title}
                    fill
                    sizes="(max-width:768px) 100vw, (max-width:1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[11px] tracking-widest text-rg-accent">{s.num}</span>
                  <DisplayHeading as="h3" size="sm" className="m-0">
                    {s.title}
                  </DisplayHeading>
                </div>
                <p className="text-rg-ink-soft text-sm leading-relaxed mt-3 max-w-[36ch]">{s.desc}</p>
                <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-rg-ink-mute group-hover:text-rg-accent group-hover:gap-3 transition-all">
                  Explore <span aria-hidden="true">→</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </SectionShell>

      <FinalCtaSection
        title={<>Tell us what you need <em>managed</em>.</>}
        label="— Get Started"
        lede="We'll scope the site, confirm service volumes, and return a proposal built around the real operation — not a template."
        primaryBtn={{ label: "Schedule Assessment", href: "/contact" }}
        secondaryBtn={{ label: "Pre-Mobilisation Form", href: "/discovery" }}
      />
    </main>
  );
}
