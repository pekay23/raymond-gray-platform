import { prisma } from "./src/lib/prisma";

async function test() {
  console.time("Promise.all Complete Time");
  try {
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    
    await Promise.all([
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

    console.log("Parallel queries successful!");
  } catch (e) {
    console.error("Error:", e);
  } finally {
    console.timeEnd("Promise.all Complete Time");
    await prisma.$disconnect();
  }
}

test();
