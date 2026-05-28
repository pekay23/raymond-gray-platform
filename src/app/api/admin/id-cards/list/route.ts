import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function GET() {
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

    const idCards = await prisma.digitalIdCard.findMany({
      orderBy: {
        issuedAt: 'desc',
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            image: true,
          }
        }
      }
    });

    return NextResponse.json({ success: true, data: idCards });
  } catch (error) {
    console.error("Error fetching ID cards:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
