import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Wrench } from "lucide-react";
import { subDays, format } from "date-fns";
import { DomainServiceDashboard } from "@/components/admin/DomainServiceDashboard";

const DOMAIN_KEYWORDS = ["engineering", "m&e", "mechanical", "electrical", "plumbing", "generator", "repair"];

export default async function EngineeringPillarPage() {
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    redirect("/signin?callbackUrl=/admin/engineering");
  }

  // Fetch real data constrained by keywords or just general for scale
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

  // Filter in-memory for accurate logic since search can be complex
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

  // Build accurate frequency dataset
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
      title="M&E Engineering" 
      kicker="Maintenance Service" 
      accent="blue" 
      iconName="wrench" 
      jobs={domainJobs} 
      stats={stats}
      timelineData={timelineData}
    />
  );
}
