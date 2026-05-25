import type { Metadata } from "next";
import {
  PageHero,
  FeatureGrid,
  ImageBand,
  PillarRows,
  ProcessTimeline,
  CalloutSlab,
  type FeatureItem,
  type Pillar,
  type TimelineStep,
} from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "Integrated Facility Management | Raymond Gray",
  description:
    "One partner for your entire facility. Raymond Gray consolidates technical, workplace, and hospitality services under one accountable IFM framework — one helpdesk, one SLA, one board-ready report.",
};

const ADVANTAGES: FeatureItem[] = [
  { id: "01", title: "Single Accountability. | Raymond Gray", desc: "One manager owns performance across all three pillars — no gaps, no ambiguity." },
  { id: "02", title: "Service Synergy. | Raymond Gray", desc: "Teams share one helpdesk — issues are logged, routed, and resolved together." },
  { id: "03", title: "Governance & Reporting. | Raymond Gray", desc: "Audit trails, compliance schedules, and board-ready monthly reporting." },
  { id: "04", title: "Consistent Standards. | Raymond Gray", desc: "The same UK-trained discipline applied across engineering, housekeeping, and hospitality." },
];

const PILLARS: Pillar[] = [
  {
    label: "Pillar 01",
    title: <>Technical <em>Services</em>.</>,
    points: [
      "HVAC, electrical, plumbing, fire safety",
      "Generators, UPS, BMS & controls",
      "IT & data infrastructure",
      "Energy management & optimisation",
      "HSE & compliance",
      "Fleet & auto engineering",
      "Capital projects & lifecycle planning",
    ],
  },
  {
    label: "Pillar 02",
    title: <>Workplace <em>Support</em>.</>,
    points: [
      "Space planning & utilisation",
      "Moves & relocations",
      "Concierge & front-of-house",
      "Travel management solutions",
      "Security systems",
      "Décor, fit-out & furniture",
      "Wellbeing & workplace experience",
    ],
  },
  {
    label: "Pillar 03",
    title: <>Hospitality & <em>Housekeeping</em>.</>,
    points: [
      "Cleaning & janitorial programmes",
      "Washroom hygiene",
      "Canteen & catering operations",
      "Waste & recycling management",
      "Boardroom & meeting support",
      "Events & client hosting",
      "Landscaping & grounds",
    ],
  },
];

const PHASES: TimelineStep[] = [
  { phase: "Phase 01", title: "Discovery & Site Assessment | Raymond Gray", desc: "Confirming assets, areas, operating hours, and service volumes." },
  { phase: "Phase 02", title: "Customised Proposal | Raymond Gray", desc: "Staffing matrix, SLA parameters, scope definition, and transparent pricing." },
  { phase: "Phase 03", title: "Structured Mobilisation | Raymond Gray", desc: "Asset audits, team inductions, and systems setup for seamless go-live." },
  { phase: "Phase 04", title: "Integrated Delivery | Raymond Gray", desc: "Live operations under one SLA, one helpdesk, one governance model." },
  { phase: "Phase 05", title: "Monthly Reporting & Continuous Improvement | Raymond Gray", desc: "Performance data, compliance status, and forward capital outlook." },
];

const AUDIT_CHECKLIST = [
  "Asset inventory across HVAC, electrical, plumbing, BMS, IT.",
  "Floor areas, finishes, and external footprint.",
  "Operating hours, shifts, and staff peak loads.",
  "Security, access, and contractor management requirements.",
  "Waste profile, segregation, and recycling targets.",
  "Catering, canteen, and hospitality service expectations.",
];

export default function IFMPage() {
  return (
    <main className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/heros/hero-ifm.webp", alt: "Integrated facility management at Raymond Gray" }}
        eyebrow="One Point of Contact · One Standard of Excellence · One Invoice"
        title={<>One <em>partner</em><br />for your entire facility.</>}
        lede="Facility management shouldn't turn you into a full-time vendor coordinator. Raymond Gray consolidates Technical Services, Workplace Support, and Hospitality & Housekeeping under one accountable partner — one helpdesk, one account manager, one SLA framework, and one board-ready monthly report."
        ctas={[
          { label: "Pre-Mobilisation Form", href: "/discovery?service=ifm", variant: "filled" },
          { label: "Schedule Assessment", href: "/contact", variant: "outline" },
        ]}
      />

      <FeatureGrid
        screenLabel="IFM Advantage"
        variant="muted"
        eyebrow="The Integrated Advantage"
        title={<>When everything is <em>connected</em>, everything is accountable.</>}
        items={ADVANTAGES}
        columns={4}
      />

      <ImageBand
        src="/images/sections/ifm/pillars.webp"
        alt="Three coordinated service binders on a conference table"
        caption="Three coordinated pillars — one integrated programme"
      />

      <PillarRows
        screenLabel="Three Pillars"
        eyebrow="The Service Catalogue"
        title={<>A service catalogue, <em>integrated</em>.</>}
        pillars={PILLARS}
      />

      <ProcessTimeline
        screenLabel="Engagement"
        variant="muted"
        eyebrow="How We Engage"
        title={<>From assessment to <em>continuous improvement</em>.</>}
        steps={PHASES}
      />

      <CalloutSlab
        screenLabel="Assessment"
        eyebrow="Equipment Assessment First"
        title={<>Pricing tailored to your building — <em>never templated</em>.</>}
        body="All IFM engagements begin with a short on-site assessment, so your proposal reflects your building — not a template."
        ctas={[{ label: "Pre-Mobilisation Form", href: "/discovery", variant: "accent" }]}
        checklist={{ label: "Audit Checklist — v1.0", tag: "Required", items: AUDIT_CHECKLIST }}
      />

      <FinalCtaSection 
        primaryBtn={{ label: "Pre-Mobilisation Form", href: "/discovery?service=ifm" }}
      />
    </main>
  );
}
