import type { Metadata } from "next";
import {
  PageHero,
  PillarRows,
  CalloutSlab,
  type Pillar,
} from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "Residential Facility Management | Raymond Gray",
  description:
    "Professional care for your home and estate. UK-trained discipline, documentation, and quality governance applied to residential developments, gated estates, apartment complexes, and private homes.",
};

const COVERAGE: Pillar[] = [
  {
    label: "Building & Systems",
    title: <>Building & systems <em>maintenance</em>.</>,
    points: [
      "PPM for shared systems — lifts, generator, pumps, fire detection",
      "Responsive maintenance for common areas",
      "Plumbing, electrical and water systems",
      "Generator, borehole and utility management",
      "Security systems and access control",
    ],
  },
  {
    label: "Resident Services",
    title: <>Cleaning & <em>resident</em> services.</>,
    points: [
      "Daily cleaning of lobbies, lifts, corridors, stairwells",
      "Washroom hygiene and consumables management",
      "Waste management and recycling coordination",
      "Staffed concierge and parcel management",
      "Resident request handling and fault reporting",
    ],
  },
];

export default function ResidentialPage() {
  return (
    <main className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/sections/construction/residential-fm.webp", alt: "Residential facility management" }}
        eyebrow="Residential Facility Management"
        title={<>Your home. Our <em>standard</em>.</>}
        lede="Professional facility management for residential developments, gated estates, apartment complexes, and private homes — the same UK-trained discipline, documentation, and quality governance we bring to corporate facilities."
        ctas={[
          { label: "Schedule a Residential Assessment", href: "/discovery?service=bespoke", variant: "filled" },
          { label: "Specialist & Bespoke", href: "/services/specialist", variant: "outline" },
        ]}
      />

      <PillarRows
        screenLabel="What We Cover"
        eyebrow="What We Cover"
        title={<>Two programmes, run as <em>one</em> service.</>}
        pillars={COVERAGE}
      />

      <CalloutSlab
        screenLabel="Our Promise"
        eyebrow="Your Home. Our Standard."
        title={<>For residents, this isn&apos;t a building — it&apos;s <em>home</em>.</>}
        body="The standard we apply to common areas and shared facilities reflects exactly that. Clean. Well-maintained. Professionally managed. Every day."
        ctas={[{ label: "Schedule a Residential Assessment", href: "/discovery?service=bespoke", variant: "accent" }]}
      />

      <FinalCtaSection
        title={<>Bring professional care to your <em>estate</em>.</>}
        primaryBtn={{ label: "Schedule a Residential Assessment", href: "/discovery?service=bespoke" }}
        secondaryBtn={{ label: "Specialist & Bespoke", href: "/services/specialist" }}
      />
    </main>
  );
}
