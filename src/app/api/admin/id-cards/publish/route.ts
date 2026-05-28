import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;

  try {
    const body = await req.json();
    const { 
      userId, 
      name, 
      position, 
      division, 
      companyName, 
      phone, 
      email, 
      website, 
      address, 
      photoUrl, 
      photoSrc,
      expiresAt, 
      showExpiry 
    } = body;

    if (!userId || !name || !position) {
      return NextResponse.json(
        { error: "Missing required fields (userId, name, position)" },
        { status: 400 }
      );
    }

    const finalPhotoUrl = photoUrl || photoSrc || null;

    // Upsert the ID card
    const idCard = await prisma.digitalIdCard.upsert({
      where: { userId },
      update: {
        name,
        position,
        division,
        companyName,
        phone,
        email,
        website,
        address,
        photoUrl: finalPhotoUrl,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        showExpiry: !!showExpiry,
      },
      create: {
        userId,
        name,
        position,
        division,
        companyName,
        phone,
        email,
        website,
        address,
        photoUrl: finalPhotoUrl,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        showExpiry: !!showExpiry,
      },
    });

    return NextResponse.json({ success: true, data: idCard });
  } catch (error) {
    console.error("Error publishing ID card:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
