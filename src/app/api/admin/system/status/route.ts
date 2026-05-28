import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startTime = Date.now();
  let dbStatus = "Disconnected";
  let dbHost = "PostgreSQL";
  const serviceStatus = process.env.RESEND_API_KEY ? "Operational" : "Not Configured";
  const serviceHost = "Resend API";
  const engineVersion = "Next.js 15.1.7";
  
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = "Connected";
    dbHost = "Neon PostgreSQL";
  } catch (error) {
    console.error("Database connection check failed:", error);
    dbStatus = "Error";
  }

  const latency = Date.now() - startTime;

  return NextResponse.json({
    database: { status: dbStatus, host: dbHost },
    service: { status: serviceStatus, host: serviceHost },
    engine: { status: "Production", host: engineVersion },
    latency: { status: "Optimal", host: `< ${latency + 2}ms Edge` }
  });
}
