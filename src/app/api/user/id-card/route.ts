import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient(await cookies());
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let dbUser = await prisma.user.findUnique({
      where: { authId: user.id },
      select: { id: true, email: true }
    });


    if (!dbUser && user.email) {
      dbUser = await prisma.user.findFirst({
        where: { email: { equals: user.email, mode: "insensitive" } },
        select: { id: true, email: true }
      });
    }

    if (!dbUser) {
      return NextResponse.json({ success: true, data: null });
    }

    const idCard = await prisma.digitalIdCard.findUnique({
      where: { userId: dbUser.id },
    });


    if (!idCard) {
      return NextResponse.json({ success: true, data: null });
    }

    return NextResponse.json({ success: true, data: idCard });
  } catch (error) {
    console.error("Error fetching ID card:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
