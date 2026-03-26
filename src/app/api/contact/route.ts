import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { contactSchema } from '@/lib/validations';
import { rateLimit } from '@/lib/rate-limit';
import { sendAdminInquiryNotification } from '@/lib/email';

const MIN_SUBMIT_TIME_MS = 3000;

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
      return NextResponse.json({ success: true, data: { id: 0 } }, { status: 200 });
    }

    // Timing check: if submitted too fast, likely a bot
    if (formLoadedAt && Date.now() - formLoadedAt < MIN_SUBMIT_TIME_MS) {
      return NextResponse.json({ success: true, data: { id: 0 } }, { status: 200 });
    }

    const newInquiry = await prisma.inquiry.create({
      data: {
        name,
        email,
        phone: phone || '',
        address: address || '',
        latitude: latitude || null,
        longitude: longitude || null,
        message: `[Service: ${serviceType || 'General'}] ${message}`,
      },
    });

    // Send admin notification (non-blocking)
    sendAdminInquiryNotification({
      name,
      email,
      phone: phone || '',
      address: address || '',
      serviceType: serviceType || 'General Inquiry',
      message,
    }).catch(err => console.error("[Contact] Email notification failed:", err));

    return NextResponse.json({ success: true, data: newInquiry }, { status: 200 });
  } catch (error) {
    console.error("[Contact]", error);
    return NextResponse.json(
      { error: 'Failed to submit inquiry' },
      { status: 500 }
    );
  }
}
