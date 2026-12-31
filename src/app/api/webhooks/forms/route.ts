import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendUniversalAdminNotification } from "@/lib/email";

// Standard endpoint for ingesting any form from any subdomain
export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get("x-api-key");
    const validKey = process.env.WEBHOOK_SECRET;

    if (!validKey || apiKey !== validKey) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { sourceDomain, formType, customerName, customerEmail, customerPhone, payload } = body;

    // Validate core fields
    if (!sourceDomain || !formType || !customerName) {
      return NextResponse.json(
        { error: "Missing required core fields: sourceDomain, formType, or customerName." },
        { status: 400 }
      );
    }

    // Generate a reference ID e.g., REQ-12345
    const count = await prisma.universalRequest.count();
    const ref = `REQ-${(count + 10000).toString()}`;

    // Store in the Hybrid model
    const request = await prisma.universalRequest.create({
      data: {
        ref,
        sourceDomain,
        formType,
        customerName,
        customerEmail: customerEmail || null,
        customerPhone: customerPhone || null,
        payload: payload || {},
        status: "NEW"
      }
    });

    // Asynchronously send the notification email
    sendUniversalAdminNotification({
      ref: request.ref,
      sourceDomain: request.sourceDomain,
      formType: request.formType,
      customerName: request.customerName,
      customerEmail: request.customerEmail,
      customerPhone: request.customerPhone,
      payload: request.payload
    });

    return NextResponse.json({ success: true, ref: request.ref });
  } catch (error) {
    console.error("Form Webhook Error:", error);
    return NextResponse.json({ error: "Failed to process form webhook." }, { status: 500 });
  }
}
