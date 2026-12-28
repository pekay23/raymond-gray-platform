import { notFound } from "next/navigation";

// Legacy inquiry details are retained in the archive and are no longer public.
export default function ArchivedInquiryPage() {
  notFound();
}
