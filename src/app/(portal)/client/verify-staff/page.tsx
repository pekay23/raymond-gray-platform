import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { QrScanner } from "@/components/verify/qr-scanner";

export const metadata = {
  title: "Verify Staff | Client Portal",
  description: "Confirm a technician or staff member assigned to your site.",
};

export default function ClientVerifyStaffPage() {
  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-500">
      <PageHeader
        title="Verify Staff"
        subtitle="Scan a digital ID QR code or enter a Staff ID (e.g. RGUS-00001) to confirm an authorised team member."
      />
      <SectionCard title="Identity Verification" description="Verification is logged and uses the staff member's official ID.">
        <QrScanner />
      </SectionCard>
    </div>
  );
}
