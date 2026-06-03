import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { contactSchema } from '@/lib/validations/inquiries';
import { rateLimit } from '@/lib/rate-limit';
import { sendUniversalAdminNotification } from '@/lib/email';

const MIN_SUBMIT_TIME_MS = 3000;

async function findAutoSuggestedTechnician(serviceType?: string): Promise<string | null> {
  try {
    const technicians = await prisma.user.findMany({
      where: {
        role: "TECHNICIAN",
        status: "APPROVED",
      },
      include: {
        assignedJobs: {
          where: {
            status: { in: ["ASSIGNED", "IN_PROGRESS"] }
          }
        }
      }
    });

    if (!technicians || technicians.length === 0) return null;

    let candidateList = [...technicians];

    if (serviceType && serviceType.trim().length > 0) {
      const term = serviceType.toLowerCase().trim();
      const match = technicians.filter(t => 
        t.specialty?.toLowerCase().includes(term) || 
        term.includes(t.specialty?.toLowerCase() || "_____")
      );
      if (match.length > 0) {
        candidateList = match;
      }
    }

    // Sort candidate list by active workload ascending
    candidateList.sort((a, b) => a.assignedJobs.length - b.assignedJobs.length);

    return candidateList[0].id;
  } catch (err) {
    console.error("[AutoAssign] Selection vector error:", err);
    return null;
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  const { success } = rateLimit(`contact:${ip}`, { max: 3 });
  if (!success) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const body = await request.json();

    const result = contactSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation Failed', details: result.error.format() },
        { status: 400 }
      );
    }

    const { name, email, phone, address, latitude, longitude, serviceType, message, honeypot, formLoadedAt } = result.data;

    // Honeypot check: if bot filled the hidden field, silently reject
    if (honeypot) {
      return NextResponse.json({ success: true, data: { id: Math.floor(Math.random() * 900000) + 10000 } }, { status: 200 });
    }

    // Timing check: if submitted too fast, likely a bot
    if (formLoadedAt && Date.now() - formLoadedAt < MIN_SUBMIT_TIME_MS) {
      return NextResponse.json({ success: true, data: { id: Math.floor(Math.random() * 900000) + 10000 } }, { status: 200 });
    }

    // Execute automatic agent identification recommendation vector
    const autoTechId = await findAutoSuggestedTechnician(serviceType);

    const count = await prisma.universalRequest.count();
    const ref = `REQ-${(count + 10000).toString()}`;

    const newRequest = await prisma.universalRequest.create({
      data: {
        ref,
        sourceDomain: "raymond-gray.org",
        formType: "General Inquiry",
        customerName: name,
        customerEmail: email || null,
        customerPhone: phone || null,
        status: "NEW",
        payload: {
          address: address || "",
          latitude: latitude || null,
          longitude: longitude || null,
          serviceType: serviceType || "General",
          message,
          autoSuggestedTechId: autoTechId,
        },
      },
    });

    // Send admin notification (non-blocking)
    sendUniversalAdminNotification({
      ref: newRequest.ref,
      sourceDomain: newRequest.sourceDomain,
      formType: newRequest.formType,
      customerName: newRequest.customerName,
      customerEmail: newRequest.customerEmail,
      customerPhone: newRequest.customerPhone,
      payload: newRequest.payload,
    }).catch(err => console.error("[Contact] Email notification failed:", err));

    return NextResponse.json({ success: true, data: { id: newRequest.ref } }, { status: 200 });
  } catch (error) {
    console.error("[Contact]", error);
    return NextResponse.json(
      { error: 'Failed to submit inquiry' },
      { status: 500 }
    );
  }
}
