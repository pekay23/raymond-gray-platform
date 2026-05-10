import { ServiceRequestPage } from "@/components/public";

export default function AuditPage() {
  return (
    <ServiceRequestPage
      index="A1"
      serviceType="Building Audit & FM Assessment"
      eyebrow="Comprehensive Audit · Facility Management · Building Assessment"
      image="/images/bia.webp"
      title={<>Building Audit & <em>Facility Management</em> Assessment.</>}
      intro="A comprehensive building audit and inspection service for commercial buildings, residential blocks, and gated communities, designed to enable effective facility management."
      sections={[
        {
          title: "How the audit works.",
          body: "Our comprehensive audit provides a complete assessment of your facility's condition so we can develop an effective facility management plan.",
          items: ["Inspection of building systems and critical areas", "Analysis and condition report with prioritised recommendations", "Custom facility management plan with schedules, resources, and budget projections", "Implementation plan with defined service levels and performance metrics"],
        },
        {
          title: "What we assess.",
          items: ["Building structure, foundations, walls, roofs, and overall condition", "Electrical distribution, wiring, emergency power, and code compliance", "Plumbing, water systems, drainage, sewage, pumps, and leak detection", "HVAC systems, controls, chillers, boilers, air handlers, and ductwork", "Fire and life-safety systems, alarms, sprinklers, and emergency lighting", "Mechanical systems including lifts, escalators, and specialist equipment"],
        },
        {
          title: "Commercial structure.",
          items: ["Comprehensive audit fee: GHS 5,000", "80% credit offer: GHS 4,000 credited back onto your first annual facility management or building maintenance invoice", "Audit takes 1-3 days on site", "Report delivered within 10 working days"],
        },
      ]}
      terms={["Complete address required for assessment planning", "Relevant records, drawings, and access arrangements should be prepared before the audit", "Recommended repairs may be conditions for facility management engagement"]}
      ctaLabel="Confirm Audit Request"
    />
  );
}
