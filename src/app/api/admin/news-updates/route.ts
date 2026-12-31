import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const newsUpdateCreateSchema = z.object({
  title: z.string().min(1).max(200),
  date: z.string().min(1),
  kind: z.string().min(1).max(100),
  excerpt: z.string().min(1).max(5000),
  published: z.boolean().optional().default(true),
});

export async function GET() {
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorised access." }, { status: 401 });
  }

  try {
    const updates = await prisma.newsUpdate.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json(updates);
  } catch (error) {
    console.error("[NEWS_API_GET_ERROR]:", error);
    return NextResponse.json({ error: "Failed to retrieve record sequence." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorised access." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = newsUpdateCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.format() },
        { status: 400 }
      );
    }

    const createdUpdate = await prisma.newsUpdate.create({
      data: {
        title: result.data.title,
        date: result.data.date,
        kind: result.data.kind,
        excerpt: result.data.excerpt,
        published: result.data.published,
      },
    });

    return NextResponse.json(createdUpdate);
  } catch (error) {
    console.error("[NEWS_API_POST_ERROR]:", error);
    return NextResponse.json({ error: "Operation critical insertion failure." }, { status: 500 });
  }
}
