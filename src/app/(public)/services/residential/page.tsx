import type { Metadata } from "next";
import {
  PageHero,
  PillarRows,
  FeatureGrid,
  SplitFeature,
  type Pillar,
  type FeatureItem,
} from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "Residential Facility Management | Raymond Gray",
  description:
    "Residential Facility Management designed for modern living. We manage apartment blocks, gated estates, company residences, and premium homes with the same discipline, systems, and operational structure used in world-class corporate facilities.",
};

const SERVICES: Pillar[] = [
  {
    label: "01",
    title: "Estate & Building Operations",
    description:
      "We manage the daily operational backbone of residential developments to ensure smooth, safe, and efficient living environments.",
    points: [
      "Estate operations management",
      "Common-area maintenance",
      "Lift & equipment coordination",
      "Generator & utility management",
      "Security coordination",
      "Waste & recycling management",
      "Landscaping oversight",
      "Vendor & contractor coordination",
    ],
  },
  {
    label: "02",
    title: "Technical Maintenance",
    description: "Our engineering teams maintain the systems residents depend on every day.",
    points: [
      "Plumbing & drainage systems",
      "Electrical systems & lighting",
      "HVAC & ventilation systems",
      "Water pumps & storage systems",
      "Generator servicing",
      "Preventive maintenance programs",
      "Utility inspections",
      "Emergency technical response",
    ],
  },
  {
    label: "03",
    title: "Cleaning & Housekeeping",
    description:
      "Cleanliness directly impacts resident satisfaction, comfort, and long-term property value. Our teams maintain residential environments to premium hospitality standards.",
    points: [
      "Janitorial services",
      "Common-area cleaning",
      "Deep cleaning programs",
      "Landscaping & grounds maintenance",
      "Waste collection coordination",
      "Poolside & recreational-area upkeep",
      "Hygiene inspections",
      "Cleaning quality-control systems",
    ],
  },
  {
    label: "04",
    title: "Resident Support Services",
    description: "We create a responsive and professionally managed experience for residents and tenants.",
    points: [
      "Concierge & reception support",
      "Visitor coordination",
      "Move-in / move-out support",
      "Complaint logging & response",
      "Service-request coordination",
      "Resident communication systems",
      "Community administration support",
      "Estate communication management",
    ],
  },
  {
    label: "05",
    title: "Company Residences & Executive Housing",
    description:
      "We support company residences and executive accommodation with discreet, hospitality-driven management services.",
    points: [
      "Staff accommodation management",
      "Executive residence support",
      "Housekeeping coordination",
      "Catering & hospitality support",
      "Security coordination",
      "Utility & maintenance oversight",
      "Logistics coordination",
      "Resident experience support",
    ],
  },
];

const ESTATE_SYSTEMS: Pillar[] = [
  {
    label: "Resident & Tenant Support",
    title: "Responsive resident experience",
    points: [
      "Digital complaint logging & tracking",
      "Resident communication systems",
      "Move-in / move-out coordination",
      "Visitor & access coordination",
      "Service-request escalation workflows",
      "Community notifications & alerts",
    ],
  },
  {
    label: "Asset & Maintenance Management",
    title: "Protecting long-term value",
    points: [
      "Planned preventive maintenance scheduling",
      "Digital maintenance reporting",
      "Asset inventory & lifecycle tracking",
      "Utility monitoring & reporting",
      "Contractor coordination systems",
      "Inspection & compliance tracking",
    ],
  },
  {
    label: "Operational Oversight",
    title: "Control & accountability",
    points: [
      "Centralized operational reporting",
      "Incident & escalation management",
      "Security coordination workflows",
      "Inspection & compliance checklists",
      "Real-time operational dashboards",
      "Workforce monitoring systems",
    ],
  },
  {
    label: "Estate Experience Management",
    title: "Hospitality-grade presentation",
    points: [
      "Concierge & hospitality coordination",
      "Community event support",
      "Cleaning quality-control systems",
      "Landscaping & presentation inspections",
      "Resident satisfaction monitoring",
      "Front-of-house operational standards",
    ],
  },
];

const DIFFERENCE: FeatureItem[] = [
  {
    id: "01",
    title: "Hospitality-Level Standards",
    desc: "We apply the discipline and presentation standards of premium hospitality environments to residential communities and estates.",
  },
  {
    id: "02",
    title: "Engineering-Led Reliability",
    desc: "Our technical teams proactively maintain utilities and infrastructure before failures occur, reducing downtime and operational disruption.",
  },
  {
    id: "03",
    title: "Technology-Driven Estate Operations",
    desc: "We use structured systems, digital workflows, operational dashboards, and reporting tools to manage facilities, residents, contractors, and assets with precision and accountability.",
  },
  {
    id: "04",
    title: "Process-Driven Service Delivery",
    desc: "Every Raymond Gray-managed property operates under defined operational procedures, escalation frameworks, inspection systems, and quality-control standards designed to maintain consistency and long-term asset value.",
  },
  {
    id: "05",
    title: "One Point of Accountability",
    desc: "Residents, developers, and property owners benefit from one coordinated management structure rather than multiple disconnected vendors and contractors.",
  },
];

export default function ResidentialPage() {
  return (
    <main id="main-content" className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/heros/residential-hero.jpg", alt: "Premium residential estate" }}
        eyebrow="Residential Facility Management"
        title={<>Residential FM <em>designed for modern living</em>.</>}
        lede="We manage apartment blocks, gated estates, company residences, and premium homes with the same discipline, systems, and operational structure used in world-class corporate facilities."
        ctas={[
          { label: "Request Residential Assessment", href: "/discovery?service=residential", variant: "filled" as const },
          { label: "Speak With Our Team", href: "/contact", variant: "outline" as const },
        ]}
      />

      <PillarRows
        screenLabel="Our Residential Services"
        variant="muted"
        eyebrow="Our Residential Services"
        title={
          <>
            Structured management for estates,
            <br />
            <em>apartments and residences</em>.
          </>
        }
        intro="Through technology-enabled management systems, engineering-led maintenance, and hospitality-driven service delivery, Raymond Gray creates professionally managed residential environments built around reliability, security, comfort, and resident experience. Residential communities require more than maintenance — they require structure, responsiveness, operational visibility, and professional management systems that residents and property owners can trust, backed by refined systems, digital workflows, centralized reporting, and disciplined operational procedures that ensure consistency, accountability, and long-term asset preservation."
        pillars={SERVICES}
      />

      <PillarRows
        screenLabel="Smart Estate Management"
        eyebrow="Smart Estate Management"
        title={
          <>
            Smart estate management powered by
            <br />
            <em>systems & technology</em>.
          </>
        }
        intro="Modern residential developments require more than manual supervision and reactive maintenance. Raymond Gray deploys structured estate management systems designed to provide visibility, control, accountability, and seamless resident support across all managed properties. Our technology-enabled approach allows property owners, developers, estate managers, and residents to benefit from organized communication, preventive maintenance scheduling, operational reporting, and faster issue resolution — combining people, process, and technology into one coordinated management framework."
        pillars={ESTATE_SYSTEMS}
      />

      <SplitFeature
        screenLabel="Build My Home For Me"
        image={{ src: "/images/sections/residential-build-my-home.jpg", alt: "Premium residence under professional construction management" }}
        eyebrow="Residential Construction Management"
        title={<>BUILD MY HOME FOR ME<sup className="align-super text-[0.5em]">®</sup></>}
        body={
          <span className="text-lg leading-relaxed text-rg-ink sm:text-xl">
            Our trademarked service manages the entire residential construction journey — from planning and contractor
            coordination to finishing and handover — with clear budgeting, milestone reporting, quality inspections,
            progress tracking, and one accountable partner throughout the build.
          </span>
        }
        ctas={[{ label: "Explore Build My Home For Me", href: "/services/build-my-home", variant: "filled" as const }]}
        priority
      />

      <FeatureGrid
        screenLabel="The Raymond Gray Difference"
        variant="muted"
        eyebrow="The Raymond Gray Difference"
        title={
          <>
            Professional residential management with
            <br />
            <em>measurable control</em>.
          </>
        }
        items={DIFFERENCE}
        columns={3}
      />

      <FinalCtaSection
        title={<>Residential environments deserve <em>professional</em> management.</>}
        lede="Whether managing a gated estate, apartment complex, company residence, staff accommodation facility, or premium home, Raymond Gray delivers structured, reliable, technology-enabled residential facility management designed around long-term operational excellence."
        primaryBtn={{ label: "Schedule Residential Consultation", href: "/discovery?service=residential" }}
      />
    </main>
  );
}
