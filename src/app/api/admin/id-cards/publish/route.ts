import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient(await cookies());
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify admin privileges
    const adminCheck = await prisma.user.findUnique({
      where: { authId: user.id },
      select: { role: true },
    });

    if (!adminCheck || (adminCheck.role !== "ADMIN" && adminCheck.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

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
