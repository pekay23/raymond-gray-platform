import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { themeDataSchema } from "@/lib/validations";
import { DEFAULT_THEME } from "@/lib/theme-defaults";

export async function GET() {
  try {
    const config = await prisma.themeConfig.findUnique({
      where: { id: "singleton" },
    });
    return NextResponse.json(config?.themeData ?? DEFAULT_THEME);
  } catch {
    return NextResponse.json(DEFAULT_THEME);
  }
}

export async function PUT(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = themeDataSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.format() },
        { status: 400 }
      );
    }

    const saved = await prisma.themeConfig.upsert({
      where: { id: "singleton" },
      update: { themeData: result.data },
      create: { id: "singleton", themeData: result.data },
    });

    return NextResponse.json(saved.themeData);
  } catch (error) {
    console.error("[Theme PUT]", error);
    return NextResponse.json({ error: "Failed to save theme" }, { status: 500 });
  }
}
