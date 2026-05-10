import { ServiceRequestPage } from "@/components/public";

export default function ScheduledRepairPage() {
  return (
    <ServiceRequestPage
      index="A3"
      serviceType="Scheduled Repairs"
      eyebrow="Planned Maintenance · 3-5 Day Service Window"
      image="/images/schedmaint.webp"
      title={<>Professional <em>scheduled</em> repairs.</>}
      intro="Book non-urgent repairs in advance for planned maintenance, clearer scheduling, and reliable service attendance."
      sections={[
        {
          title: "Scheduled repair scope.",
          items: ["Electrical, plumbing, HVAC, AC, appliances, generators, IT, networking, carpentry, and lock work", "Preferred date and time-window planning", "Access notes and site readiness checks", "Parts and extra labour approved before work proceeds"],
        },
        {
          title: "What is included.",
          items: ["Standard call-out includes the first hour of work", "Digital job cards and photos where applicable", "60-day workmanship guarantee on covered labour", "Safety-first compliance and site verification"],
        },
      ]}
      terms={["Schedule at least three days in advance where possible", "Replacement parts are billed separately and require approval", "Technician arrival must be confirmed before billing starts", "Electronic payments only; no cash payments"]}
      ctaLabel="Book Scheduled Repair"
    />
  );
}
