import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validations/auth";
import { generateUserDisplayId } from "@/lib/user-id";
import { hash } from "bcryptjs";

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
      { message: "If this email is available, an account has been created." },
      { status: 200 }
    );
    if (!emailAllowed) return generic;

    // Generic response on duplicates to prevent email enumeration.
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return generic;

    const hashedPassword = await hash(password, 12);
    const displayId = await generateUserDisplayId();
    
    // We are no longer using Supabase auth. 
    // Creating the user directly in our database.
    await prisma.user.create({
      data: { 
        name, 
        email, 
        password: hashedPassword,
        role: "CLIENT", 
        displayId 
      },
    });

    return NextResponse.json(
      { message: "Your account has been created successfully. You can now log in." },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Signup]", error);
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
