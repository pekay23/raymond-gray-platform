import { PageHeader } from "@/components/portal/PageHeader";
import { IdCardGenerator } from "@/components/admin/id-cards/IdCardGenerator";

export const metadata = {
  title: "ID Card Generator | Admin Hub",
  description: "Generate and print professional staff ID cards",
};

export default function IdCardsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="ID Card Generator"
        subtitle="Create print-ready CR80 staff ID cards. Select a staff member or enter details manually, then download or print."
      />
      <IdCardGenerator />
    </div>
  );
}
