import { prisma } from "./src/lib/prisma";
import { format, subDays } from "date-fns";

async function test() {
  console.time("Total Test Duration");
  try {
    const sevenDaysAgo = subDays(new Date(), 7);
    const fourteenDaysAgo = subDays(new Date(), 14);
    
    console.time("1. Promise.all Fetch");
    const [
      recentInquiries, 
      recentVehicleBookings, 
      analyticsInquiries, 
      analyticsBookings, 
      totalInquiries, 
      totalVehicleBookings, 
      totalTechs, 
      activeTechsCount,
      emergencyCount,
      activeInqCount,
      activeVehCount
    ] = await Promise.all([
      prisma.inquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 15,
        select: {
          id: true,
          createdAt: true,
          startedAt: true,
          name: true,
          phone: true,
          message: true,
          status: true,
          technician: { select: { name: true } },
        },
      }),
      prisma.vehicleBooking.findMany({
        orderBy: { createdAt: "desc" },
        take: 15,
        select: {
          id: true,
          createdAt: true,
          updatedAt: true,
          fullName: true,
          whatsappNumber: true,
          vehicleMake: true,
          vehicleModel: true,
          serviceType: true,
          status: true,
          technician: { select: { name: true } },
        },
      }),
      prisma.inquiry.findMany({
        where: { createdAt: { gte: fourteenDaysAgo } },
        select: { createdAt: true, message: true }
      }),
      prisma.vehicleBooking.findMany({
        where: { createdAt: { gte: fourteenDaysAgo } },
        select: { createdAt: true, serviceType: true }
      }),
      prisma.inquiry.count(),
      prisma.vehicleBooking.count(),
      prisma.user.count({ where: { role: "TECHNICIAN" } }),
      prisma.user.count({
        where: {
          role: "TECHNICIAN",
          OR: [
            { assignedJobs: { some: { status: "IN_PROGRESS" } } },
            { vehicleJobs: { some: { status: "IN_PROGRESS" } } },
          ],
        },
      }),
      prisma.inquiry.count({ where: { message: { contains: "Emergency", mode: 'insensitive' } } }),
      prisma.inquiry.count({ where: { status: "IN_PROGRESS" } }),
      prisma.vehicleBooking.count({ where: { status: "IN_PROGRESS" } }),
    ]);
    console.timeEnd("1. Promise.all Fetch");

    console.time("2. In-memory compute");

    // Define activeJobs count sum
    const totalActiveJobs = activeInqCount + activeVehCount;

    // 1. Merge lists for visual display table
    const displayJobs = [
      ...recentInquiries.map((i) => ({
        id: i.id,
        createdAt: i.createdAt,
        startedAt: i.startedAt,
        name: i.name,
        phone: i.phone,
        message: i.message,
        status: i.status,
        type: "INQUIRY" as const,
        detailLink: `/admin/inquiries/${i.id}`,
        technician: i.technician,
      })),
      ...recentVehicleBookings.map((v) => ({
        id: v.id,
        createdAt: v.createdAt,
        startedAt: v.updatedAt,
        name: v.fullName,
        phone: v.whatsappNumber,
        message: `[Service: Vehicle Repair] ${v.vehicleMake} ${v.vehicleModel} - ${v.serviceType}`,
        status: v.status,
        type: "VEHICLE" as const,
        detailLink: `/admin/vehicle-bookings/${v.id}`,
        technician: v.technician,
      })),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    // 2. Merge raw analytic timestamps
    const analyticalContext = [
      ...analyticsInquiries.map(i => ({ createdAt: i.createdAt, message: i.message, type: 'INQUIRY' })),
      ...analyticsBookings.map(b => ({ createdAt: b.createdAt, message: `[Service: ${b.serviceType}]`, type: 'VEHICLE' }))
    ];

    const allJobs = displayJobs; 
    const activeJobs = allJobs.filter((i) => i.status === "IN_PROGRESS");

    // ACCURATE metrics calculation
    const thisWeekCount = analyticalContext.filter((i) => i.createdAt >= sevenDaysAgo).length;
    const lastWeekCount = analyticalContext.filter(
      (i) => i.createdAt >= fourteenDaysAgo && i.createdAt < sevenDaysAgo
    ).length;
    const growthRate =
      lastWeekCount === 0
        ? thisWeekCount > 0
          ? 100
          : 0
        : Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100);
    const growthText =
      growthRate >= 0 ? `+${growthRate}% from last week` : `${growthRate}% last week`;

    const serviceCounts: Record<string, number> = {};
    analyticalContext.forEach((inq) => {
      const match = inq.message.match(/\[Service: (.*?)\]/);
      const type = match ? match[1] : "General";
      serviceCounts[type] = (serviceCounts[type] || 0) + 1;
    });
    const serviceData = Object.keys(serviceCounts).map((key) => ({
      name: key,
      value: serviceCounts[key],
    }));

    const timelineData = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, "MMM dd");
      const count = analyticalContext.filter(
        (inq) => format(new Date(inq.createdAt), "MMM dd") === dateStr
      ).length;
      timelineData.push({ date: dateStr, count });
    }

    const stats = {
      total: totalInquiries + totalVehicleBookings,
      emergency: emergencyCount,
      active: totalActiveJobs,
      servicing: totalActiveJobs,
    };

    console.timeEnd("2. In-memory compute");
    console.log("Computed Data Sizes:", {
      activeTechsCount,
      analyticalContextCount: analyticalContext.length,
      timelineData,
      serviceData
    });

  } catch (e) {
    console.error("Runtime Error:", e);
  } finally {
    console.timeEnd("Total Test Duration");
    await prisma.$disconnect();
  }
}

test();
