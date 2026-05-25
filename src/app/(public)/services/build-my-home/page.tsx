import type { Metadata } from "next";
import {
  PageHero,
  FeatureGrid,
  ProcessTimeline,
  CalloutSlab,
  type FeatureItem,
  type TimelineStep,
} from "@/components/public/sections";
import { FinalCtaSection } from "@/components/public/FinalCtaSection";

export const metadata: Metadata = {
  title: "BUILD MY HOME FOR ME® | Raymond Gray",
  description:
    "Your complete home-building journey, managed for you. A single point of accountability from planning to handover — every phase fully costed, paid in advance, and signed off before the next begins.",
};

const PHASE_OPTIONS: FeatureItem[] = [
  { id: "5", title: "Five-Phase | Raymond Gray", desc: "Ideal for most residential builds — broad milestones, fewer sign-off gates." },
  { id: "8", title: "Eight-Phase | Raymond Gray", desc: "More financial and budget flexibility across the build." },
  { id: "12", title: "Twelve-Phase | Raymond Gray", desc: "The smallest financial commitment per phase, with the most gates." },
];

const PHASES: TimelineStep[] = [
  {
    phase: "Phase 01",
    title: "Planning & Pre-Construction | Raymond Gray",
    desc: "Brief, feasibility, concept and full design, planning and permitting, site setup. Closes on approved design, a permitting plan, and Notice to Proceed.",
  },
  {
    phase: "Phase 02",
    title: "Groundworks & Foundations | Raymond Gray",
    desc: "Setting-out, excavation, foundations, substructure, ground slab, underground services. Closes on a foundation inspection sign-off with photographic and structural record — before any concrete above ground.",
  },
  {
    phase: "Phase 03",
    title: "Superstructure to Roof — Weather-Tight Shell | Raymond Gray",
    desc: "Frame, walls, upper floors, roof structure, openings, and full waterproofing. Closes on structural and roof/waterproofing sign-off — sealed against the elements.",
  },
  {
    phase: "Phase 04",
    title: "First Fix to Finishes | Raymond Gray",
    desc: "MEP and ELV rough-in, plastering, screeds, ceilings, tiling prep, joinery first fix, external render. Closes on first-fix and wet-area waterproofing sign-offs — before walls are closed.",
  },
  {
    phase: "Phase 05",
    title: "Close-Out & Handover | Raymond Gray",
    desc: "Second fix, final finishes, commissioning, snagging, deep clean, and full documentation. Closes on practical completion and client handover — followed by 180 days of free call-outs.",
  },
];

const TEAM: FeatureItem[] = [
  { title: "Project Director | Raymond Gray", desc: "Overall accountability to the client." },
  { title: "Project Manager | Raymond Gray", desc: "Day-to-day delivery, coordination, and reporting." },
  { title: "Quantity Surveyor | Raymond Gray", desc: "Phase costing, procurement control, variation management." },
  { title: "Site Engineer | Raymond Gray", desc: "Technical supervision and drawing compliance." },
  { title: "QA / QC Inspector | Raymond Gray", desc: "Workmanship standards and mandatory quality gates." },
  { title: "Procurement Lead | Raymond Gray", desc: "Supplier sourcing, deliveries, and site logistics." },
  { title: "HSE Officer | Raymond Gray", desc: "Site safety and compliance." },
  { title: "Document Controller | Raymond Gray", desc: "Drawings, checklists, approvals, warranties, handover pack." },
];

export default function BuildMyHomePage() {
  return (
    <main className="rg-public relative">
      <PageHero
        screenLabel="Overview"
        image={{ src: "/images/sections/construction/bmhfm.webp", alt: "BUILD MY HOME FOR ME programme" }}
        eyebrow="BUILD MY HOME FOR ME®"
        title={<>Your home-building journey, <em>managed</em> for you.</>}
        lede="A single point of accountability from planning and pre-construction through close-out and handover. Every phase is fully costed before it begins, paid before work commences, and ends with a formal inspection and your sign-off before the next begins."
        ctas={[
          { label: "Schedule a Discovery Meeting", href: "/discovery?service=bmhfm", variant: "filled" },
          { label: "Specialist & Bespoke", href: "/services/specialist", variant: "outline" },
        ]}
      />

      <FeatureGrid
        screenLabel="Phase Options"
        variant="muted"
        eyebrow="Choose Your Cadence"
        title={<>Three ways to <em>phase</em> your build.</>}
        intro="Every option follows the same quality governance — they differ only in how the work, and the financial commitment, is divided."
        items={PHASE_OPTIONS}
        columns={3}
      />

      <ProcessTimeline
        screenLabel="The Phases"
        eyebrow="The Five Core Phases"
        title={<>Every phase ends with a <em>close-out</em> gate.</>}
        steps={PHASES}
      />

      <FeatureGrid
        screenLabel="Your Team"
        eyebrow="Your Dedicated Project Team"
        title={<>Eight roles, one accountable <em>delivery</em> team.</>}
        items={TEAM}
        columns={4}
      />

      <CalloutSlab
        screenLabel="The Rules"
        eyebrow="Operating Policies — Non-Negotiable"
        title={<>Transparent by design, with <em>180 days</em> of support after handover.</>}
        body="Exclusive to BUILD MY HOME FOR ME® clients: free repairs and call-outs for 180 days after handover, covering workmanship defects."
        ctas={[{ label: "Schedule a Discovery Meeting", href: "/discovery?service=bmhfm", variant: "accent" }]}
        checklist={{
          label: "How It Works",
          tag: "Always",
          items: [
            "Each phase fully costed and paid 100% in advance",
            "No next phase without close-out inspection and sign-off",
            "All scope changes documented and approved — no informal variations",
            "Site security continuous, even during pauses between phases",
            "Weekly progress updates — photos, costs, risks, next steps",
          ],
        }}
      />

      <FinalCtaSection
        title={<>Build with a single, accountable <em>partner</em>.</>}
        primaryBtn={{ label: "Schedule a Discovery Meeting", href: "/discovery?service=bmhfm" }}
        secondaryBtn={{ label: "Specialist & Bespoke", href: "/services/specialist" }}
      />
    </main>
  );
}
