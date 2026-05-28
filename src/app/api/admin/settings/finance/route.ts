import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let settings = await prisma.systemSettings.findUnique({
      where: { id: "singleton" }
    });

    if (!settings) {
      settings = await prisma.systemSettings.create({
        data: { id: "singleton", paymentDetails: {} }
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching system settings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await request.json();

    const settings = await prisma.systemSettings.upsert({
      where: { id: "singleton" },
      update: { paymentDetails: payload.paymentDetails },
      create: { id: "singleton", paymentDetails: payload.paymentDetails }
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating system settings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
