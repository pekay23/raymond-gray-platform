import { ServiceRequestPage } from "@/components/public";

export default function EmergencyRepairPage() {
  return (
    <ServiceRequestPage
      index="A2"
      serviceType="Emergency & On-Demand Repairs"
      eyebrow="24/7 Emergency & On-Demand Call Outs"
      image="/images/247emerg.webp"
      title={<>Fast, professional fixes <em>when you need them</em>.</>}
      intro="Electrical, plumbing, AC, appliances, generators, and more. Transparent pricing, digital job cards, and a 60-day workmanship guarantee."
      sections={[
        {
          title: "Urgent response options.",
          items: ["Weekday same-day response: 4-8 hours", "Weekday next-day response for planned urgent work", "Saturday and public holiday response windows", "Emergency response within 2 hours, subject to dispatch confirmation"],
        },
        {
          title: "How it works.",
          items: ["Book and describe the issue", "Dispatch confirms ETA and work order", "Technician arrival is verified on site", "Diagnosis and make-safe actions are prioritised", "Digital close-out record and workmanship guarantee follow"],
        },
      ]}
      terms={["Call-out fee covers first hour only", "Additional time and parts are confirmed before extra work begins", "Safety issues are addressed before proceeding", "Electronic payments only; no cash payments"]}
      ctaLabel="Confirm Emergency Request"
    />
  );
}
