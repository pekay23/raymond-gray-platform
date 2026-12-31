import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { subDays, format } from "date-fns";
import { ServiceDashboard } from "@/components/admin/ServiceDashboard";
import { SERVICE_AREA_CONFIGS } from "@/lib/service-area-config";

export function generateStaticParams() {
  return Object.keys(SERVICE_AREA_CONFIGS).map((service) => ({ service }));
}

export default async function ServiceAreaDashboardPage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service } = await params;

  const config = SERVICE_AREA_CONFIGS[service];
  if (!config) {
    notFound();
  }

  const session = await auth();
  if (!session || !["ADMIN", "SUPER_ADMIN"].includes(session.user?.role ?? "")) {
    redirect(`/signin?callbackUrl=/admin/service-areas/${service}`);
  }

  const inquiries = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      createdAt: true,
      name: true,
      message: true,
      status: true,
      phone: true,
      approvedAmount: true,
      quotedAmount: true,
      technician: { select: { name: true } },
    },
  });

  const serviceJobs = inquiries
    .filter((job) => {
      const text = (job.message + " " + (job.name || "")).toLowerCase();
      return config.keywords.some((kw) => text.includes(kw));
    })
    .map((job) => ({
      id: job.id,
      createdAt: job.createdAt,
      name: job.name,
      message: job.message,
      status: job.status,
      phone: job.phone,
      detailLink: `/admin/inquiries/${job.id}`,
    }));

  const revenue = inquiries
    .filter((job) => {
      const text = (job.message + " " + (job.name || "")).toLowerCase();
      return config.keywords.some((kw) => text.includes(kw));
    })
    .reduce((sum, job) => sum + (job.approvedAmount ?? job.quotedAmount ?? 0), 0);

  const stats = {
    total: serviceJobs.length,
    active: serviceJobs.filter(
      (job) => job.status === "IN_PROGRESS" || job.status === "ASSIGNED"
    ).length,
    resolved: serviceJobs.filter((job) => job.status === "RESOLVED").length,
    pending: serviceJobs.filter((job) => job.status === "PENDING").length,
    revenue,
  };

  const timelineData = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dateStr = format(date, "MMM dd");
    const count = serviceJobs.filter(
      (job) => format(new Date(job.createdAt), "MMM dd") === dateStr
    ).length;
    timelineData.push({ date: dateStr, count });
  }

  return (
    <ServiceDashboard
      title={config.title}
      kicker={config.kicker}
      accent={config.accent as "blue" | "green" | "pink" | "purple" | "red" | "violet" | "amber" | "emerald"}
      iconName={config.iconName as "wrench" | "bms" | "zap" | "flame" | "briefcase" | "coffee" | "shield"}
      jobs={serviceJobs}
      stats={stats}
      timelineData={timelineData}
    />
  );
}
