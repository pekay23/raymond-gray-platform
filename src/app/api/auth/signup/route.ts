import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validations/auth";
import { generateUserDisplayId } from "@/lib/user-id";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")
    ?? "unknown";

  const { success } = rateLimit(`signup:${ip}`, { max: 5 });
  if (!success) {
    return NextResponse.json({ message: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const result = signupSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ message: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { name, email, password } = result.data;

    // Email-specific rate limit to prevent spam.
    const { success: emailAllowed } = rateLimit(`signup-email:${email}`, { max: 3, windowMs: 60 * 60 * 1000 });
    const generic = NextResponse.json(
      { message: "If this email is available, a verification link has been sent." },
      { status: 200 }
    );
    if (!emailAllowed) return generic;

    // Generic response on duplicates to prevent email enumeration.
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return generic;

    // Create the Supabase Auth identity (sends the confirmation email).
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.AUTH_URL || "http://localhost:3000";
    const supabase = createClient(await cookies());
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: `${baseUrl}/auth/callback?next=${encodeURIComponent("/signin?registered=1")}`,
      },
    });

    if (error || !data.user) {
      console.error("[Signup]", error);
      return generic; // avoid leaking which emails exist / are rejected
    }

    // App profile, linked to the Supabase auth user.
    const displayId = await generateUserDisplayId();
    await prisma.user.create({
      data: { name, email, role: "CLIENT", authId: data.user.id, displayId },
    });

    return NextResponse.json(
      { message: "If this email is available, a verification link has been sent." },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Signup]", error);
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
