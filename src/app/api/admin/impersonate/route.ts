import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const body = await req.json();
    const { userId, action } = body;
    const cookieStore = await cookies();

    // To stop impersonating, the session must have originalAdminId
    if (action === "stop") {
      if (!session.user.originalAdminId) {
        return NextResponse.json({ error: "Not impersonating" }, { status: 400 });
      }
      cookieStore.delete("impersonate_id");
      return NextResponse.json({ success: true });
    }

    // To start impersonating, the user must be a SUPER_ADMIN
    if (session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // Set cookie
    cookieStore.set("impersonate_id", userId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60, // 1 hour
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Impersonate error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
