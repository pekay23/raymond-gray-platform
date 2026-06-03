import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { supportServiceCreateSchema } from "@/lib/validations/support-services";
import { generateSupportRef } from "@/lib/support-ref";
import { rateLimit } from "@/lib/rate-limit";
import { sendSupportServiceNotification } from "@/lib/email";

const MIN_SUBMIT_TIME_MS = 2000;

// Support requests are submitted from the remote-support subdomain
// (remotesupport.raymond-gray.org is a separate app). Lock CORS to that origin
// for any direct browser call; the subdomain's server-to-server proxy is exempt.
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://remotesupport.raymond-gray.org",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  Vary: "Origin",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

// PUBLIC: Create a new support service request
export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const { success } = rateLimit(`support-service:${ip}`, { max: 5 });
  if (!success) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: corsHeaders }
    );
  }

  try {
    const body = await request.json();
    const result = supportServiceCreateSchema.safeParse(body);

    if (!result.success) {
      console.error(
        "[Support Service] Validation Failed:",
        JSON.stringify(result.error.format(), null, 2)
      );
      return NextResponse.json(
        { error: "Validation Failed", details: result.error.format() },
        { status: 400, headers: corsHeaders }
      );
    }

    const data = result.data;

    // Honeypot: silently accept bot submissions (give no signal).
    if (data.honeypot) {
      return NextResponse.json(
        { success: true, ref: `RGS-${String(Math.floor(Math.random() * 90000) + 10000)}` },
        { headers: corsHeaders }
      );
    }

    // Timing: a human can't read + fill the form this fast.
    if (data.formLoadedAt && Date.now() - data.formLoadedAt < MIN_SUBMIT_TIME_MS) {
      return NextResponse.json(
        { success: true, ref: `RGS-${String(Math.floor(Math.random() * 90000) + 10000)}` },
        { headers: corsHeaders }
      );
    }

    const ref = await generateSupportRef();

    const supportRequest = await prisma.supportServiceRequest.create({
      data: {
        ref,
        sourceDomain: "remotesupport.raymond-gray.org",
        fullName: data.fullName,
        email: data.email || null,
        phone: data.phone || null,
        company: data.company || null,
        serviceType: data.serviceType || "Contact Inquiry",
        message: data.message,
      },
    });

    // Notify admin (non-blocking)
    sendSupportServiceNotification({
      ref: supportRequest.ref,
      sourceDomain: supportRequest.sourceDomain,
      fullName: supportRequest.fullName,
      email: supportRequest.email,
      phone: supportRequest.phone,
      company: supportRequest.company,
      serviceType: supportRequest.serviceType,
      message: supportRequest.message,
    }).catch((err) =>
      console.error("[Support Service] Admin email notification failed:", err)
    );

    return NextResponse.json(
      {
        success: true,
        ref: supportRequest.ref,
        message: `Request received! Your reference is ${supportRequest.ref}.`,
      },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("[Support Service POST] ERROR:", error);
    return NextResponse.json(
      { error: "Failed to submit request" },
      { status: 500, headers: corsHeaders }
    );
  }
}

// ADMIN: List support service requests (paginated)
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
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "25", 10)));
  const search = searchParams.get("search")?.trim();
  const status = searchParams.get("status")?.trim();
  const skip = (page - 1) * limit;

  const where = {
    ...(status && status !== "ALL" ? { status: status as never } : {}),
    ...(search
      ? {
          OR: [
            { ref: { contains: search, mode: "insensitive" as const } },
            { fullName: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
            { company: { contains: search, mode: "insensitive" as const } },
            { message: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  try {
    const [requests, total] = await Promise.all([
      prisma.supportServiceRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          ref: true,
          createdAt: true,
          fullName: true,
          email: true,
          company: true,
          serviceType: true,
          status: true,
        },
      }),
      prisma.supportServiceRequest.count({ where }),
    ]);

    return NextResponse.json({ data: requests, total, page, limit });
  } catch (error) {
    console.error("[Support Services GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch requests" },
      { status: 500 }
    );
  }
}
