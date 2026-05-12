import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorised access." }, { status: 401 });
  }

  try {
    const updates = await prisma.newsUpdate.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(updates);
  } catch (error) {
    console.error("[NEWS_API_GET_ERROR]:", error);
    return NextResponse.json({ error: "Failed to retrieve record sequence." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorised access." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title, date, kind, excerpt } = body;

    if (!title || !date || !kind || !excerpt) {
      return NextResponse.json({ error: "Missing crucial data metrics." }, { status: 400 });
    }

    const createdUpdate = await prisma.newsUpdate.create({
      data: {
        title,
        date,
        kind,
        excerpt,
        published: true,
      },
    });

    return NextResponse.json(createdUpdate);
  } catch (error) {
    console.error("[NEWS_API_POST_ERROR]:", error);
    return NextResponse.json({ error: "Operation critical insertion failure." }, { status: 500 });
  }
}
