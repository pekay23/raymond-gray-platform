import type { Metadata } from "next";
import {
  PageHero,
  PillarRows,
  SplitFeature,
  CalloutSlab,
  type Pillar,
} from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "Workplace Support | Raymond Gray",
  description:
    "Experience, productivity, and operational flow. Space planning, moves, concierge, travel management, security, fit-out, and workplace wellbeing — coordinated under one integrated programme.",
};

const DISCIPLINES: Pillar[] = [
  {
    label: "01",
    title: <>Space Planning & <em>Utilisation</em>.</>,
    points: [
      "Occupancy analysis and utilisation studies",
      "Layout optimisation and flow improvement",
      "Space standards development",
      "Future-state planning aligned to workforce strategy",
    ],
  },
  {
    label: "02",
    title: <>Moves & <em>Relocations</em>.</>,
    points: [
      "Move planning and project management",
      "Furniture and equipment coordination",
      "IT and connectivity handover",
      "Post-move settling and snagging",
    ],
  },
  {
    label: "03",
    title: <>Concierge & <em>Front-of-House</em>.</>,
    points: [
      "Visitor arrival management and sign-in",
      "Meeting room booking and setup",
      "Parcel, courier and delivery management",
      "Concierge and VIP hosting support",
    ],
  },
  {
    label: "04",
    title: <>Travel <em>Management</em>.</>,
    points: [
      "Flight and hotel booking at corporate rates",
      "Ground transport, airport pickups and chauffeur",
      "Visa management and itinerary planning",
      "Real-time, in-trip support",
    ],
  },
  {
    label: "05",
    title: <>Security & <em>Access</em>.</>,
    points: [
      "Access control installation and management",
      "CCTV monitoring and incident review",
      "Security patrol coordination",
      "Visitor and contractor access control",
    ],
  },
  {
    label: "06",
    title: <>Décor, Fit-Out & <em>Furniture</em>.</>,
    points: [
      "Workplace concept and layout design",
      "Finishes selection and specification",
      "Ergonomic and bespoke furniture",
      "Coordinated delivery with technical teams",
    ],
  },
  {
    label: "07",
    title: <>Wellbeing & <em>Experience</em>.</>,
    points: [
      "Workplace experience standards",
      "Wellbeing programme coordination",
      "Environment quality monitoring",
      "Feedback and continuous improvement",
    ],
  },
];

export default function WorkplacePage() {
  return (
    <main id="main-content" className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/heros/hero-workplace.webp", alt: "Raymond Gray workplace support services" }}
        eyebrow="Workplace Support — Experience, Productivity & Flow"
        title={<>Where your building becomes a <em>workplace</em>.</>}
        lede="The services your people feel every day — arrivals, meetings, moves, travel, and the spaces in between. Run well, they fade into the background. Run by us, they're coordinated as one."
        ctas={[
          { label: "Discuss Workplace Support", href: "/discovery?service=workplace", variant: "filled" },
          { label: "Explore IFM", href: "/services/ifm", variant: "outline" },
        ]}
      />

      <PillarRows
        screenLabel="Disciplines"
        eyebrow="What We Cover"
        title={<>Seven services, one <em>seamless</em> experience.</>}
        pillars={DISCIPLINES}
      />

      <SplitFeature
        screenLabel="Seamless Arrivals"
        variant="muted"
        eyebrow="Travel Management"
        title={<>Seamless arrivals — <em>nothing</em> left to chance.</>}
        body="Our logistics desk manages the full journey, from landing to building entry — coordinating ground transport, security, and reception so your visitors and executives arrive without friction."
        image={{ src: "/images/sections/workplace/travel-logistics.webp", alt: "Travel and arrivals logistics" }}
        points={[
          "Negotiated corporate flight and hotel rates",
          "Airport pickups and chauffeur coordination",
          "Visa, documentation and itinerary planning",
          "Coordination with site security and reception",
        ]}
      />

      <SplitFeature
        reverse
        screenLabel="Space Planning"
        eyebrow="Space Planning & Fit-Out"
        title={<>Designed around how people <em>actually</em> work.</>}
        body="Occupancy data and flow studies shape layouts that match your workforce strategy — then our fit-out and furniture teams deliver them, coordinated with engineering."
        image={{ src: "/images/sections/workplace/space-planning.webp", alt: "Workplace space planning and fit-out" }}
        points={[
          "Occupancy analysis and utilisation studies",
          "Layout optimisation and space standards",
          "Ergonomic and bespoke furniture procurement",
          "Delivery coordinated with technical teams",
        ]}
      />

      <CalloutSlab
        screenLabel="Integrated"
        eyebrow="Better Together"
        title={<>Separated from Technical Services, these services lose <em>coordination</em>.</>}
        body="Under the IFM model, the disconnects disappear — one helpdesk, one team, all aligned to the same standard."
        ctas={[{ label: "Discuss Workplace Support", href: "/discovery?service=workplace", variant: "accent" }]}
      />

      <FinalCtaSection
        title={<>Give your people a workplace that simply <em>works</em>.</>}
        primaryBtn={{ label: "Discuss Workplace Support", href: "/discovery?service=workplace" }}
        secondaryBtn={{ label: "Explore Integrated FM", href: "/services/ifm" }}
      />
    </main>
  );
}
