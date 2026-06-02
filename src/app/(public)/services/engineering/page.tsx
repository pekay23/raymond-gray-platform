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
  title: "Technical Services | Raymond Gray",
  description:
    "Engineering excellence — the silent, reliable heartbeat of your property. HVAC, electrical, plumbing, fire safety, BMS, IT infrastructure, HSE, and capital lifecycle planning delivered by UK-trained engineers.",
};

const DISCIPLINES: Pillar[] = [
  {
    label: "Discipline 01",
    title: <>HVAC & <em>Mechanical</em>.</>,
    points: [
      "System design and installation",
      "Precision cooling for data and server rooms",
      "Planned preventive maintenance programmes",
      "Energy retrofits and optimisation",
    ],
  },
  {
    label: "Discipline 02",
    title: <>Electrical & <em>Power Systems</em>.</>,
    points: [
      "Generator and power-plant installation & maintenance",
      "Electrical distribution and LV switchgear",
      "UPS systems and power quality management",
      "Lighting design and automation",
    ],
  },
  {
    label: "Discipline 03",
    title: <>Plumbing & <em>Fire Safety</em>.</>,
    points: [
      "Domestic hot and cold water systems",
      "Sanitary and drainage systems",
      "Firefighting — sprinklers, hydrants, suppression",
      "Water treatment and Legionella management",
    ],
  },
  {
    label: "Discipline 04",
    title: <>Building Automation & <em>Controls</em>.</>,
    points: [
      "BMS installation, integration & commissioning",
      "Sustainable-energy monitoring and reporting",
      "24/7 remote diagnostics and fault detection",
      "Setpoint management and trend analysis",
    ],
  },
  {
    label: "Discipline 05",
    title: <>IT & <em>Data Infrastructure</em>.</>,
    points: [
      "Structured cabling — fibre, CAT6 / CAT7",
      "Data-centre design and infrastructure",
      "In-house IT support and helpdesk",
      "Server room and cabinet management",
    ],
  },
  {
    label: "Discipline 06",
    title: <>HSE & <em>Compliance</em>.</>,
    points: [
      "Risk assessments and safety policy development",
      "Staff training and toolbox talks",
      "Fire compliance, audits and statutory readiness",
      "Incident reporting and corrective action",
    ],
  },
];

export default function EngineeringPage() {
  return (
    <main id="main-content" className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/heros/hero-technical.webp", alt: "Raymond Gray technical services engineering" }}
        eyebrow="Technical Services — Engineering Excellence"
        title={<>The silent, reliable <em>heartbeat</em> of your property.</>}
        lede="Your building's complex systems are its lifeblood. Raymond Gray's UK-trained engineers design, install, and maintain them with disciplined, proactive care — preventing problems, not just fixing them."
        ctas={[
          { label: "Request a Technical Assessment", href: "/discovery?service=technical", variant: "filled" },
          { label: "Explore IFM", href: "/services/ifm", variant: "outline" },
        ]}
      />

      <PillarRows
        screenLabel="Disciplines"
        eyebrow="Core Disciplines"
        title={<>Six engineering <em>disciplines</em>, one standard.</>}
        pillars={DISCIPLINES}
      />

      <SplitFeature
        screenLabel="Asset Intelligence"
        variant="muted"
        eyebrow="Asset Intelligence & Lifecycle Planning"
        title={<>We don&apos;t just maintain assets — we <em>score</em> them.</>}
        body="The Asset Health Index (RG) tracks condition by system and asset, driving a prioritised, board-ready capital plan — so investment is planned years ahead, not reacted to."
        image={{ src: "/images/sections/technical/capital-projects.webp", alt: "Capital planning and asset intelligence" }}
        points={[
          "Asset Health Index with condition scores",
          "Prioritisation framework for maintenance decisions",
          "3–10 year capital outlook with replacement schedules",
          "Board-ready capital planning format",
        ]}
      />

      <SplitFeature
        reverse
        screenLabel="Capital Projects"
        eyebrow="Capital Projects & Consultancy"
        title={<>Delivery, <em>coordinated</em> with your operations.</>}
        body="From lifecycle planning to project delivery, our capital works are coordinated with the teams who run your building every day."
        image={{ src: "/images/sections/technical/governance.webp", alt: "Engineering governance and project delivery" }}
        points={[
          "Lifecycle planning and capex forecasting",
          "Design input and technical consultancy",
          "BIM and digital enablement where applicable",
          "Handover documentation and updated asset register",
        ]}
      />

      <CalloutSlab
        screenLabel="Delivery Model"
        eyebrow="How We Deliver"
        title={<>Self-delivery for core services. A <em>governed</em> partner network for specialist trades.</>}
        body="Every partner operates under Raymond Gray's standards, SLAs, permit-to-work systems, and safety rules — so the accountability never fragments."
        ctas={[{ label: "Request a Technical Assessment", href: "/discovery?service=technical", variant: "accent" }]}
        checklist={{
          label: "Governance Model",
          tag: "Standard",
          items: [
            "Raymond Gray standards and SLAs",
            "Permit-to-work systems",
            "Site safety rules and inductions",
            "One accountable manager across trades",
          ],
        }}
      />

      <FinalCtaSection
        title={<>Engineer reliability into your <em>building</em>.</>}
        primaryBtn={{ label: "Request a Technical Assessment", href: "/discovery?service=technical" }}
        secondaryBtn={{ label: "Explore Integrated FM", href: "/services/ifm" }}
      />
    </main>
  );
}
