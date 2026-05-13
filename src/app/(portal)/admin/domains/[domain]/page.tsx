import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { subDays, format } from "date-fns";
import { DomainServiceDashboard } from "@/components/admin/DomainServiceDashboard";
import { DOMAIN_CONFIGS } from "@/lib/domain-config";

export function generateStaticParams() {
  return Object.keys(DOMAIN_CONFIGS).map((domain) => ({ domain }));
}

export default async function DomainDashboardPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain } = await params;

  const config = DOMAIN_CONFIGS[domain];
  if (!config) {
    notFound();
  }

  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    redirect(`/signin?callbackUrl=/admin/domains/${domain}`);
  }

  const inquiries = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      createdAt: true,
      name: true,
      message: true,
      status: true,
      phone: true,
    },
  });

  const domainJobs = inquiries
    .filter((job) => {
      const text = (job.message + " " + (job.name || "")).toLowerCase();
      return config.keywords.some((kw) => text.includes(kw));
    })
    .map((j) => ({
      ...j,
      detailLink: `/admin/inquiries/${j.id}`,
    }));

  const stats = {
    total: domainJobs.length,
    active: domainJobs.filter(
      (j) => j.status === "IN_PROGRESS" || j.status === "ASSIGNED"
    ).length,
    resolved: domainJobs.filter((j) => j.status === "RESOLVED").length,
    pending: domainJobs.filter((j) => j.status === "PENDING").length,
  };

  const timelineData = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dateStr = format(date, "MMM dd");
    const count = domainJobs.filter(
      (j) => format(new Date(j.createdAt), "MMM dd") === dateStr
    ).length;
    timelineData.push({ date: dateStr, count });
  }

  return (
    <DomainServiceDashboard
      title={config.title}
      kicker={config.kicker}
      accent={config.accent as any}
      iconName={config.iconName as any}
      jobs={domainJobs}
      stats={stats}
      timelineData={timelineData}
    />
  );
}
