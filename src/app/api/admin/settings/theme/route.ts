import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { themeDataSchema } from "@/lib/validations/theme";
import { DEFAULT_THEME } from "@/lib/theme-defaults";

const INITIAL_THEME = {
  light: DEFAULT_THEME,
  dark: DEFAULT_THEME, // Fallback to light if no dark defined yet
};

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const config = await prisma.themeConfig.findUnique({
      where: { id: "singleton" },
    });
    
    const data = config?.themeData as { light?: Record<string, string>, dark?: Record<string, string> } | null;
    if (data && data.light && data.dark) {
      return NextResponse.json(data);
    }
    
    // Migration: If old flat data exists, put it in light
    if (data && !data.light) {
      return NextResponse.json({ light: data, dark: DEFAULT_THEME });
    }

    return NextResponse.json(INITIAL_THEME);
  } catch {
    return NextResponse.json(INITIAL_THEME);
  }
}

export async function PUT(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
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
