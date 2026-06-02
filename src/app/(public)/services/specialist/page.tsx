import type { Metadata } from "next";
import { PageHero, SplitFeature } from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "Specialist & Bespoke | Raymond Gray",
  description:
    "Tailored for private clients and discerning standards — construction finishing and interior décor, the BUILD MY HOME FOR ME® programme, and residential facility management.",
};

export default function SpecialistPage() {
  return (
    <main id="main-content" className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/heros/hero-specialist.webp", alt: "Raymond Gray specialist and bespoke services" }}
        eyebrow="Specialist & Bespoke"
        title={<>Tailored for private clients & <em>discerning</em> standards.</>}
        lede="For private clients, high-net-worth individuals, and projects that demand personal accountability. The same engineering discipline that runs corporate facilities, applied to your home, your finishes, and your build."
        ctas={[
          { label: "Schedule a Discovery Meeting", href: "/discovery?service=bespoke", variant: "filled" },
          { label: "Explore IFM", href: "/services/ifm", variant: "outline" },
        ]}
      />

      <SplitFeature
        screenLabel="Finishing"
        eyebrow="Construction Finishing & Interior Décor"
        title={<>Engineering-grade discipline, brought to <em>interiors</em>.</>}
        body="Razor-sharp finishes, coordinated trades, and a clean, well-run worksite — for private and corporate interiors where the detail is everything."
        image={{ src: "/images/sections/construction/finishing-details.webp", alt: "Specialist construction finishing" }}
        ctas={[{ label: "Explore Finishing", href: "/services/construction", variant: "filled" }]}
      />

      <SplitFeature
        reverse
        variant="muted"
        screenLabel="Build My Home"
        eyebrow="BUILD MY HOME FOR ME®"
        title={<>Your complete home-building journey, <em>managed</em> for you.</>}
        body="A single point of accountability from planning to handover. Every phase is fully costed before it begins, paid before work commences, and signed off before the next begins."
        image={{ src: "/images/sections/construction/bmhfm.webp", alt: "BUILD MY HOME FOR ME programme" }}
        ctas={[{ label: "Discover the Programme", href: "/services/build-my-home", variant: "filled" }]}
      />

      <SplitFeature
        screenLabel="Residential"
        eyebrow="Residential Facility Management"
        title={<>Professional care for your home & <em>estate</em>.</>}
        body="UK-trained discipline and documentation applied to residential developments, gated estates, apartment complexes, and private homes."
        image={{ src: "/images/sections/construction/residential-fm.webp", alt: "Residential facility management" }}
        ctas={[{ label: "Explore Residential FM", href: "/services/residential", variant: "filled" }]}
      />

      <FinalCtaSection
        title={<>Tell us about your project, build, or <em>estate</em>.</>}
        primaryBtn={{ label: "Schedule a Discovery Meeting", href: "/discovery?service=bespoke" }}
        secondaryBtn={{ label: "About Raymond Gray", href: "/about" }}
      />
    </main>
  );
}
