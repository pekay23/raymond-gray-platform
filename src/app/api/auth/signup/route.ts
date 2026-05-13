import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import crypto from "crypto";
import { rateLimit } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validations/auth";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")
    ?? "unknown";

  const { success } = rateLimit(`signup:${ip}`, { max: 5 });
  if (!success) {
    return NextResponse.json({ message: "Too many requests. Please try again later." }, { status: 429 });
  }

  // Rate limit emails per address (3 per hour)
  try {
    const body = await req.json();
    const result = signupSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ message: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { name, email, password } = result.data;

    // Email-specific rate limit to prevent email spam
    const { success: emailAllowed } = rateLimit(`signup-email:${email}`, { max: 3, windowMs: 60 * 60 * 1000 });
    if (!emailAllowed) {
      // Return generic success to prevent enumeration
      return NextResponse.json({ message: "If this email is available, a verification link has been sent." }, { status: 200 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      // Generic response to prevent email enumeration
      return NextResponse.json({ message: "If this email is available, a verification link has been sent." }, { status: 200 });
    }

    const hashedPassword = await hash(password, 12);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "CLIENT",
      },
    });

    const verifyToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(verifyToken).digest("hex");
    const expires = new Date(new Date().getTime() + 24 * 60 * 60 * 1000);

    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: hashedToken,
        expires,
      },
    });

    const senderEmail = process.env.EMAIL_FROM || "Raymond Gray <noreply@raymond-gray.org>";
    const baseUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";

    await resend.emails.send({
      from: senderEmail,
      to: email,
      subject: 'Verify your email address',
      html: `
        <h2>Welcome to Raymond Gray, ${name}!</h2>
        <p>Please verify your email to enable booking features.</p>
        <p><a href="${baseUrl}/auth/verify?token=${verifyToken}">Click here to verify your email</a></p>
      `,
    });

    return NextResponse.json({ message: "If this email is available, a verification link has been sent." }, { status: 201 });
  } catch (error) {
    console.error("[Signup]", error);
    return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
