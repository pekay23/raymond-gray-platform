// Set required env vars for neon adapter if needed, but it should read from .env automatically with bun.
import { prisma } from "./src/lib/prisma";

async function test() {
  console.time("Queries");
  try {
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    
    console.time("recentInquiries");
    await prisma.inquiry.findMany({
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
    });
    console.timeEnd("recentInquiries");

    console.time("recentVehicleBookings");
    await prisma.vehicleBooking.findMany({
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
    });
    console.timeEnd("recentVehicleBookings");

    console.time("analyticsInquiries");
    await prisma.inquiry.findMany({
      where: { createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true, message: true }
    });
    console.timeEnd("analyticsInquiries");

    console.time("analyticsBookings");
    await prisma.vehicleBooking.findMany({
      where: { createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true, serviceType: true }
    });
    console.timeEnd("analyticsBookings");

    console.time("counts");
    await Promise.all([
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
    console.timeEnd("counts");

    console.log("All queries executed successfully!");
  } catch (e) {
    console.error("Error during query execution:", e);
  } finally {
    console.timeEnd("Queries");
    await prisma.$disconnect();
  }
}

test();
