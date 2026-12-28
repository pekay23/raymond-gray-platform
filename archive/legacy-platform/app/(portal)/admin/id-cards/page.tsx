import { PageHeader } from "@/components/portal/PageHeader";
import { IdCardsManager } from "@/components/admin/id-cards/IdCardsManager";

export const metadata = {
  title: "ID Card Generator | Admin Hub",
  description: "Generate and print professional staff ID cards",
};

export default function IdCardsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="ID Card Management"
        subtitle="Create print-ready CR80 staff ID cards or manage published ones."
      />

      <IdCardsManager />
    </div>
  );
}
