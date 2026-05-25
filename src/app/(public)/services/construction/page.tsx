import type { Metadata } from "next";
import {
  PageHero,
  SplitFeature,
  PillarRows,
  FeatureGrid,
  type Pillar,
  type FeatureItem,
} from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "Construction Finishing & Interior Décor | Raymond Gray",
  description:
    "The difference is in the detail. Engineering-grade discipline brought to interiors — design and space planning, specialist finishing works, and furnishing, fixtures, and styling.",
};

const WORKS: Pillar[] = [
  {
    label: "Specialist Finishing",
    title: <>Finishing <em>works</em>.</>,
    points: [
      "Flooring — LVT, carpet, hardwood, laminate, tiling",
      "Wall finishes — painting, wallpapers, feature walls",
      "Ceilings — suspended, acoustic, decorative",
      "Joinery & millwork — cabinetry, reception desks",
    ],
  },
  {
    label: "Furnishing & Styling",
    title: <>Furnishing, fixtures & <em>styling</em>.</>,
    points: [
      "Furniture sourcing, bespoke manufacture & install",
      "Lighting fixture specification and installation",
      "Bathroom and sanitary ware installation",
      "Artwork, accessory and styling coordination",
    ],
  },
];

const STANDARD: FeatureItem[] = [
  {
    id: "01",
    title: "Meticulous Craftsmanship. | Raymond Gray",
    desc: "Razor-sharp paint lines, perfectly aligned wallpaper seams, and impeccably laid flooring.",
  },
  {
    id: "02",
    title: "Project Management Discipline. | Raymond Gray",
    desc: "Clear timelines, rigorous quality checks at each stage, and clean, safe worksites.",
  },
  {
    id: "03",
    title: "Cohesive Integration. | Raymond Gray",
    desc: "The finishing team works with our engineers — lighting, HVAC, and data points designed in, never afterthoughts.",
  },
];

export default function ConstructionPage() {
  return (
    <main className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/heros/hero-construction.webp", alt: "Raymond Gray construction finishing and interiors" }}
        eyebrow="Construction Finishing & Interior Décor"
        title={<>The difference is in the <em>detail</em>.</>}
        lede="We bring engineering-grade discipline to interiors. From first concept to the final styled detail, every surface is delivered with precision — and coordinated with the systems behind the walls."
        ctas={[
          { label: "Get a Quote for Your Fit-Out", href: "/discovery?service=bespoke", variant: "filled" },
          { label: "Specialist & Bespoke", href: "/services/specialist", variant: "outline" },
        ]}
      />

      <SplitFeature
        screenLabel="Design"
        eyebrow="Interior Design & Space Planning"
        title={<>Designed, visualised, then <em>built</em>.</>}
        body="Private and corporate interior design that starts with how the space will be used — and shows you the result in 3D before a single commitment is made."
        image={{ src: "/images/sections/construction/finishing-details-2.webp", alt: "Interior design and space planning" }}
        points={[
          "Private and corporate interior design",
          "Space planning and optimisation",
          "Material and finishes selection with your approval",
          "3D visualisation and renderings before commitment",
        ]}
      />

      <PillarRows
        screenLabel="The Work"
        eyebrow="What We Deliver"
        title={<>From structural finishes to the final <em>styling</em>.</>}
        pillars={WORKS}
      />

      <FeatureGrid
        screenLabel="The Standard"
        variant="muted"
        eyebrow="The Raymond Gray Finishing Standard"
        title={<>Three pillars hold every <em>finish</em> to account.</>}
        items={STANDARD}
        columns={3}
      />

      <FinalCtaSection
        title={<>Bring the detail to your <em>interior</em>.</>}
        primaryBtn={{ label: "Get a Quote for Your Fit-Out", href: "/discovery?service=bespoke" }}
        secondaryBtn={{ label: "Specialist & Bespoke", href: "/services/specialist" }}
      />
    </main>
  );
}
