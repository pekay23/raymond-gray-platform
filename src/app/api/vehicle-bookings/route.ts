import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { vehicleBookingCreateSchema } from "@/lib/validations/vehicle-bookings";
import { generateJobId } from "@/lib/job-id";
import { rateLimit } from "@/lib/rate-limit";
import { appendBookingToSheet } from "@/lib/google-sheets";
import { sendAdminBookingNotification, sendCustomerConfirmation } from "@/lib/email";

const MIN_SUBMIT_TIME_MS = 3000;

// Vehicle bookings are submitted cross-origin from the vehicles subdomain
// (vehicles.raymond-gray.org is a separate app). Lock CORS to that origin.
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://vehicleservices.raymond-gray.org",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  Vary: "Origin",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

// PUBLIC: Create a new vehicle booking
export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const { success } = rateLimit(`vehicle-booking:${ip}`, { max: 5 });
  if (!success) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: corsHeaders }
    );
  }

  try {
    const body = await request.json();
    const result = vehicleBookingCreateSchema.safeParse(body);

    if (!result.success) {
      console.error("[Vehicle Booking] Validation Failed:", JSON.stringify(result.error.format(), null, 2));
      return NextResponse.json(
        { error: "Validation Failed", details: result.error.format() },
        { status: 400, headers: corsHeaders }
      );
    }

    const data = result.data;

    // Honeypot: silently reject bot submissions
    if (data.honeypot) {
      return NextResponse.json(
        { success: true, jobId: `RGV-${String(Math.floor(Math.random() * 90000) + 10000).padStart(5, "0")}` },
        { headers: corsHeaders }
      );
    }

    // Timing check: reject fast submissions
    if (data.formLoadedAt && Date.now() - data.formLoadedAt < MIN_SUBMIT_TIME_MS) {
      return NextResponse.json(
        { success: true, jobId: `RGV-${String(Math.floor(Math.random() * 90000) + 10000).padStart(5, "0")}` },
        { headers: corsHeaders }
      );
    }

    const jobId = await generateJobId();

    const booking = await prisma.vehicleBooking.create({
      data: {
        jobId,
        fullName: data.fullName,
        whatsappNumber: data.whatsappNumber,
        email: data.email || null,
        location: data.location,
        latitude: data.latitude || null,
        longitude: data.longitude || null,
        vehicleMake: data.vehicleMake,
        vehicleModel: data.vehicleModel,
        regNumber: data.regNumber.toUpperCase(),
        odometer: data.odometer || null,
        serviceType: data.serviceType,
        description: data.description,
        preferredDate: data.preferredDate || null,
        bookingOption: data.bookingOption || "dropoff",
        photoUrls: data.photoUrls || [],
      },
    });

    // Phase 3: Sync to Google Sheets (non-blocking)
    appendBookingToSheet({
      jobId: booking.jobId,
      createdAt: booking.createdAt.toISOString(),
      fullName: booking.fullName,
      whatsappNumber: booking.whatsappNumber,
      email: booking.email || "",
      location: booking.location,
      vehicleMake: booking.vehicleMake,
      vehicleModel: booking.vehicleModel,
      regNumber: booking.regNumber,
      odometer: booking.odometer || "",
      serviceType: booking.serviceType,
      description: booking.description,
      preferredDate: booking.preferredDate || "",
      status: booking.status,
      technician: "",
      quotedAmount: "",
      approvedAmount: "",
      invoiceNo: "",
      paymentStatus: "",
      notes: "",
    }).catch(err => console.error("[Vehicle Booking] Google Sheets sync failed:", err));

    // Phase 4: Send email notifications (non-blocking)
    const notificationData = {
      jobId: booking.jobId,
      fullName: booking.fullName,
      whatsappNumber: booking.whatsappNumber,
      email: booking.email,
      location: booking.location,
      vehicleMake: booking.vehicleMake,
      vehicleModel: booking.vehicleModel,
      regNumber: booking.regNumber,
      odometer: booking.odometer,
      serviceType: booking.serviceType,
      description: booking.description,
      preferredDate: booking.preferredDate,
    };
    sendAdminBookingNotification(notificationData).catch((err) =>
      console.error("[Vehicle Booking] Admin email notification failed:", err)
    );
    sendCustomerConfirmation(notificationData).catch((err) =>
      console.error("[Vehicle Booking] Customer confirmation email failed:", err)
    );

    return NextResponse.json(
      {
        success: true,
        jobId: booking.jobId,
        message: `Booking received! Your Job ID is ${booking.jobId}. We'll confirm via WhatsApp.`,
      },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("[Vehicle Booking POST] ERROR:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500, headers: corsHeaders }
    );
  }
}

// ADMIN: List all vehicle bookings (paginated)
export async function GET(req: Request) {
  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "50", 10)));
  const search = searchParams.get("search")?.trim();
  const status = searchParams.get("status")?.trim();
  const skip = (page - 1) * limit;
  const where = {
    ...(status && status !== "ALL" ? { status: status as never } : {}),
    ...(search
      ? {
          OR: [
            { jobId: { contains: search, mode: "insensitive" as const } },
            { fullName: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
            { whatsappNumber: { contains: search, mode: "insensitive" as const } },
            { regNumber: { contains: search, mode: "insensitive" as const } },
            { vehicleMake: { contains: search, mode: "insensitive" as const } },
            { vehicleModel: { contains: search, mode: "insensitive" as const } },
            { serviceType: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  try {
    const [bookings, total] = await Promise.all([
      prisma.vehicleBooking.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          jobId: true,
          createdAt: true,
          fullName: true,
          whatsappNumber: true,
          email: true,
          location: true,
          vehicleMake: true,
          vehicleModel: true,
          regNumber: true,
          serviceType: true,
          status: true,
          technician: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
      prisma.vehicleBooking.count({ where }),
    ]);

    return NextResponse.json({ data: bookings, total, page, limit });
  } catch (error) {
    console.error("[Vehicle Bookings GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}
