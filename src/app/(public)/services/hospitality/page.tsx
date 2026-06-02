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
  title: "Hospitality & Housekeeping | Raymond Gray",
  description:
    "Presentation, hygiene, and client standards. Cleaning, washroom hygiene, catering, waste, boardroom and event hosting, and landscaping — delivered to a documented, auditable standard.",
};

const DISCIPLINES: Pillar[] = [
  {
    label: "01",
    title: <>Cleaning & <em>Janitorial</em>.</>,
    points: [
      "Daily cleaning across all occupied areas",
      "Periodic deep cleans and specialist treatments",
      "Post-construction and handover cleans",
      "Cleaning to a documented, auditable standard",
    ],
  },
  {
    label: "02",
    title: <>Washroom <em>Hygiene</em>.</>,
    points: [
      "Consumables — paper, soap, sanitiser",
      "Sanitisation programme and monitoring",
      "Periodic deep cleans and ceramic treatment",
      "Compliance with hygiene and health standards",
    ],
  },
  {
    label: "03",
    title: <>Canteen & <em>Catering</em>.</>,
    points: [
      "Menu planning aligned to your workforce",
      "Daily canteen and cafeteria operations",
      "HACCP compliance and food safety",
      "Cashless payment integration",
    ],
  },
  {
    label: "04",
    title: <>Waste & <em>Recycling</em>.</>,
    points: [
      "Collection, segregation and disposal",
      "Recycling programmes and stream management",
      "Waste profiling and volume reporting",
      "Alignment with sustainability targets",
    ],
  },
  {
    label: "05",
    title: <>Boardroom & <em>Meeting Support</em>.</>,
    points: [
      "Pre-meeting setup to a defined brief",
      "AV and technology readiness checks",
      "Catering coordination for in-room service",
      "Reset and turnaround between bookings",
    ],
  },
  {
    label: "06",
    title: <>Events & <em>Client Hosting</em>.</>,
    points: [
      "Event planning and logistics coordination",
      "Cocktail and drinks reception management",
      "Client and VIP hosting",
      "Full setup, service and teardown",
    ],
  },
  {
    label: "07",
    title: <>Landscaping & <em>Grounds</em>.</>,
    points: [
      "Grounds and garden maintenance",
      "External area cleaning and upkeep",
      "Car park management and line marking",
      "Seasonal planting and external presentation",
    ],
  },
];

export default function HospitalityPage() {
  return (
    <main id="main-content" className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/heros/hero-hospitality.webp", alt: "Raymond Gray hospitality and housekeeping services" }}
        eyebrow="Hospitality & Housekeeping"
        title={<>Presentation, hygiene & <em>client standards</em>.</>}
        lede="The first thing your clients notice, and the standard your people live in. From spotless floors to flawless events, Raymond Gray keeps your environment immaculate — to a documented, auditable standard."
        ctas={[
          { label: "Discuss Hospitality Services", href: "/discovery?service=hospitality", variant: "filled" },
          { label: "Explore IFM", href: "/services/ifm", variant: "outline" },
        ]}
      />

      <PillarRows
        screenLabel="Disciplines"
        eyebrow="What We Cover"
        title={<>Seven programmes, one <em>impeccable</em> standard.</>}
        pillars={DISCIPLINES}
      />

      <SplitFeature
        screenLabel="Catering"
        variant="muted"
        eyebrow="Canteen & Catering Operations"
        title={<>From daily canteen to <em>boardroom</em> hospitality.</>}
        body="Food safety and presentation, run with the same discipline as everything else — menu planning, HACCP-compliant kitchens, and catering for meetings and events."
        image={{ src: "/images/sections/hospitality/catering.webp", alt: "Catering and canteen operations" }}
        points={[
          "Menu planning aligned to workforce preferences",
          "Hygiene controls, HACCP and food safety",
          "Cashless payment integration",
          "Catering for meetings, events and boardrooms",
        ]}
      />

      <SplitFeature
        reverse
        screenLabel="Events"
        eyebrow="Events, Cocktails & Client Hosting"
        title={<>Curated hosting, from <em>arrival</em> to teardown.</>}
        body="When you host, presentation is everything. We plan, set up, serve, and reset — so your event runs flawlessly and your space is back to standard the next morning."
        image={{ src: "/images/sections/hospitality/sectors.webp", alt: "Events and client hosting" }}
        points={[
          "Event planning and logistics coordination",
          "Cocktail and drinks reception management",
          "Client and VIP hosting experience",
          "Full setup, service, teardown and reset",
        ]}
      />

      <CalloutSlab
        screenLabel="Integrated"
        eyebrow="One Operational Picture"
        title={<>Full visibility of your building&apos;s <em>operational state</em>.</>}
        body="An engineering shutdown triggers a cleaning schedule adjustment. A client event triggers a boardroom deep clean and catering — all coordinated from the same helpdesk."
        ctas={[{ label: "Discuss Hospitality Services", href: "/discovery?service=hospitality", variant: "accent" }]}
      />

      <FinalCtaSection
        title={<>Make every arrival an <em>impression</em>.</>}
        primaryBtn={{ label: "Discuss Hospitality Services", href: "/discovery?service=hospitality" }}
        secondaryBtn={{ label: "Explore Integrated FM", href: "/services/ifm" }}
      />
    </main>
  );
}
