import { ServiceRequestPage } from "@/components/public";

export default function ServicingPage() {
  return (
    <ServiceRequestPage
      index="A4"
      serviceType="Equipment Servicing"
      eyebrow="Standard Servicing · Professional Maintenance"
      image="/images/schedmaint.webp"
      title={<>Professional equipment <em>servicing</em>.</>}
      intro="Regular maintenance for generators, air conditioners, pumps, UPS systems, refrigerators, and other equipment to protect performance and longevity."
      sections={[
        {
          title: "Standard servicing includes.",
          items: ["Replacement of standard service parts where applicable", "Oils, lubricants, filters, seals, and gaskets", "Refrigerant gas for ACs where applicable", "Performance testing and service record update"],
        },
        {
          title: "Quote and service process.",
          items: ["Equipment details reviewed for accurate pricing", "Standard call-out fee: GHS 350", "Servicing cost varies by equipment type and size", "Quote response usually within one working day", "Service scheduled within 3-5 days after quote acceptance"],
        },
      ]}
      terms={["Damaged parts requiring replacement are raised as a separate work order", "Servicing cost is quoted separately based on equipment details", "Additional labour beyond standard servicing is confirmed before work proceeds", "Valid site location is required"]}
      ctaLabel="Request Servicing Quote"
    />
  );
}
