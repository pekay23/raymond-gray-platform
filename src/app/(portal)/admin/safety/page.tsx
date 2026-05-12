import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Flame } from "lucide-react";
import { subDays, format } from "date-fns";
import { DomainServiceDashboard } from "@/components/admin/DomainServiceDashboard";

const DOMAIN_KEYWORDS = ["fire", "safety", "alarm", "drill", "smoke", "emergency", "hazard", "extinguisher"];

export default async function SafetyPillarPage() {
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    redirect("/signin?callbackUrl=/admin/safety");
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

  const domainJobs = inquiries.filter(job => {
    const text = (job.message + " " + (job.name || "")).toLowerCase();
    return DOMAIN_KEYWORDS.some(kw => text.includes(kw));
  }).map(j => ({
    ...j,
    detailLink: `/admin/inquiries/${j.id}`
  }));

  const stats = {
    total: domainJobs.length,
    active: domainJobs.filter(j => j.status === "IN_PROGRESS" || j.status === "ASSIGNED").length,
    resolved: domainJobs.filter(j => j.status === "RESOLVED").length,
    pending: domainJobs.filter(j => j.status === "PENDING").length,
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
      title="Fire & Safety" 
      kicker="Maintenance Service" 
      accent="red" 
      iconName="flame" 
      jobs={domainJobs} 
      stats={stats}
      timelineData={timelineData}
    />
  );
}
