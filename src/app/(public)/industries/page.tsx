import type { Metadata } from "next";
import { PageHero, PillarRows, type Pillar } from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "Industries We Serve | Raymond Gray",
  description:
    "Built for complex operations across every industry. From supermarkets and food manufacturing plants to aviation facilities, industrial operations, oil & gas sites, and corporate estates, Raymond Gray delivers engineering-led FM, workplace support, and operational control.",
};

const INDUSTRIES: Pillar[] = [
  {
    label: "01",
    title: "Restaurants & Fast Food Chains",
    description:
      "High-volume food operations require speed, hygiene, equipment reliability, and seamless customer-facing environments. We support restaurants, cafés, quick-service chains, and hospitality venues with integrated technical maintenance, cleaning programs, kitchen support systems, and operational coordination designed for demanding service environments.",
    points: [
      "Kitchen equipment maintenance",
      "HVAC & extraction systems",
      "Deep cleaning & sanitation",
      "Grease & waste management",
      "Dining-area housekeeping",
      "Pest-control coordination",
      "Facility compliance inspections",
      "Front-of-house support",
    ],
  },
  {
    label: "02",
    title: "Supermarkets & Retail",
    description:
      "Retail environments require uninterrupted operations, reliable cooling systems, customer comfort, and consistently high presentation standards. Raymond Gray supports supermarkets, shopping facilities, and retail environments with integrated engineering, housekeeping, waste management, and operational support services.",
    points: [
      "Refrigeration & HVAC maintenance",
      "Generator & backup power support",
      "Janitorial & floor care",
      "Waste & recycling programs",
      "Security coordination",
      "Utility management",
      "Car park & external maintenance",
      "Preventive maintenance scheduling",
    ],
  },
  {
    label: "03",
    title: "Industrial & Manufacturing Facilities",
    description:
      "Factories and production environments require disciplined maintenance systems, HSE compliance, and operational resilience. We support industrial and manufacturing operations with engineering maintenance, utility management, industrial cleaning, workforce coordination, and structured operational processes.",
    points: [
      "Planned preventive maintenance",
      "Utilities & power systems",
      "HVAC & industrial ventilation",
      "Boiler & compressed air systems",
      "Industrial cleaning programs",
      "HSE & compliance management",
      "Technical manpower support",
      "Facility asset management",
    ],
  },
  {
    label: "04",
    title: "Food Manufacturing Plants",
    description:
      "Food-processing environments demand strict hygiene standards, reliable utilities, operational uptime, and compliance-led maintenance. Raymond Gray supports food manufacturing facilities with sanitation systems, engineering support, utility management, and operational coordination tailored for food-safe environments.",
    points: [
      "Hygiene & sanitation programs",
      "Controlled-environment HVAC systems",
      "Water & drainage systems",
      "Waste segregation & recycling",
      "Generator & utility management",
      "Compliance-led maintenance",
      "Cleaning quality inspections",
      "Facility reporting systems",
    ],
  },
  {
    label: "05",
    title: "Aviation Facilities",
    description:
      "Aviation environments require precision, safety culture, operational discipline, and technical reliability. Raymond Gray supports hangars, aviation training centers, executive terminals, maintenance facilities, and operational support environments with integrated engineering and workplace services.",
    points: [
      "Hangar facility maintenance",
      "HVAC & technical infrastructure",
      "Ground support area upkeep",
      "Executive lounge hospitality",
      "Power & backup systems",
      "Operational logistics support",
      "Technical facility inspections",
      "Facility compliance coordination",
    ],
  },
  {
    label: "06",
    title: "Oil & Gas Facilities",
    description:
      "Energy-sector environments require disciplined operations, strict HSE systems, and reliable infrastructure support. We support operational compounds, accommodation facilities, offices, and technical environments for the oil & gas sector with integrated maintenance and workplace support services.",
    points: [
      "Camp & accommodation FM",
      "Technical maintenance",
      "Generator & power management",
      "HSE compliance support",
      "Catering & housekeeping",
      "Access control systems",
      "Logistics coordination",
      "Operational reporting",
    ],
  },
  {
    label: "07",
    title: "Corporate Offices & Headquarters",
    description:
      "Modern workplaces require seamless operations, technical reliability, hospitality-driven support, and professional presentation standards. Raymond Gray creates efficient workplace environments through integrated technical, operational, and hospitality services delivered under one accountable management structure.",
    points: [
      "Workplace support services",
      "Technical maintenance",
      "Corporate catering",
      "Reception & concierge",
      "Space planning & relocations",
      "Executive support services",
      "Cleaning & janitorial programs",
      "Smart workplace systems",
    ],
  },
];

const CAPABILITIES: Pillar[] = [
  {
    label: "Digital Operations",
    title: "Connected, accountable workflows",
    points: [
      "CAFM-enabled facility management systems",
      "Centralized helpdesk & complaint management",
      "QR-based inspections & reporting",
      "Mobile workforce reporting tools",
      "Real-time escalation workflows",
    ],
  },
  {
    label: "Asset & Maintenance Management",
    title: "Protecting asset performance",
    points: [
      "Preventive maintenance scheduling",
      "Asset lifecycle tracking",
      "Utility monitoring & reporting",
      "Contractor & permit-to-work management",
      "Compliance & inspection systems",
    ],
  },
  {
    label: "Operational Oversight",
    title: "Visibility from site to dashboard",
    points: [
      "Management dashboards & reporting",
      "Incident escalation systems",
      "Resident & tenant communication platforms",
      "Service-level monitoring",
      "Performance analytics & reporting",
    ],
  },
];

export default function IndustriesPage() {
  return (
    <main id="main-content" className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/heros/industries-hero.jpg", alt: "Complex industrial and commercial operations" }}
        eyebrow="Industries We Serve"
        title={<>Built for complex operations across <em>every industry</em>.</>}
        lede="From supermarkets and food manufacturing plants to aviation facilities, industrial operations, oil & gas sites, and corporate estates, Raymond Gray delivers engineering-led facility management, workplace support, and operational services tailored to high-performance environments."
        ctas={[
          { label: "Schedule Industry Assessment", href: "/discovery?service=industry", variant: "filled" as const },
        ]}
      />

      <PillarRows
        screenLabel="Industries We Serve"
        variant="muted"
        eyebrow="Industries We Serve"
        title={
          <>
            One operating model.
            <br />
            <em>Adapted to your environment</em>.
          </>
        }
        intro="We combine disciplined personnel, refined operational systems, and technology-enabled management platforms to keep facilities safe, efficient, compliant, and professionally managed. Every industry operates differently — a supermarket depends on uninterrupted refrigeration and presentation, a manufacturing plant on hygiene and maintenance discipline, aviation and oil & gas on reliability and safety compliance with zero room for failure. Raymond Gray adapts its Integrated Facility Management model to the operational realities of each environment, using UK-influenced standards, engineering-led processes, digital workflows, centralized reporting, and structured procedures to help clients consolidate vendors, improve responsiveness, protect assets, and maintain exceptional operational standards."
        pillars={INDUSTRIES}
      />

      <PillarRows
        screenLabel="Technology & Operational Control"
        eyebrow="Technology & Operational Control"
        title={
          <>
            Technology-enabled operations with
            <br />
            <em>real-time accountability</em>.
          </>
        }
        intro="Raymond Gray combines disciplined personnel with refined operational systems and technology-driven management platforms that provide visibility, structure, and operational control across every facility we manage. Our teams operate using digital workflows, centralized reporting systems, inspection protocols, escalation procedures, and structured operational processes designed to improve responsiveness, compliance, and asset performance."
        pillars={CAPABILITIES}
      />

      <FinalCtaSection
        title={<>One operating model. Adapted for <em>every</em> industry.</>}
        lede="Whether managing a supermarket, industrial facility, aviation environment, food manufacturing plant, oil & gas site, or corporate headquarters, Raymond Gray delivers the systems, personnel, technology, and accountability required to keep operations running safely, efficiently, and professionally."
        primaryBtn={{ label: "Discuss Your Industry Requirements", href: "/discovery?service=industry" }}
      />
    </main>
  );
}
