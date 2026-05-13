import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { confirmArrivalSchema } from "@/lib/validations/inquiries";

export async function POST(request: Request) {
  const session = await auth();

  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  const { success } = rateLimit(`arrival:${ip}`, { max: 5 });
  if (!success) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const result = confirmArrivalSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: 'Validation failed', details: result.error.format() }, { status: 400 });
    }

    const { workOrder, code, latitude, longitude } = result.data;

    await prisma.arrivalConfirmation.create({
      data: {
        workOrder,
        code,
        latitude,
        longitude
      },
    });

    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error) {
    console.error("[Confirm Arrival]", error);
    return NextResponse.json({ error: 'Failed to confirm arrival' }, { status: 500 });
  }
}
