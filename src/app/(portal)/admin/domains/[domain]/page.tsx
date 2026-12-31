import { redirect } from "next/navigation";

export default async function LegacyDomainRedirect({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain } = await params;
  redirect(`/admin/service-areas/${domain}`);
}
