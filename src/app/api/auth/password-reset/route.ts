import { NextResponse } from 'next/server';
import { resend } from "@/lib/resend";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")
    ?? "unknown";
  const { success } = rateLimit(`password-reset:${ip}`, { max: 5 });
  if (!success) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const { email } = await req.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Per-email rate limit (3 per hour)
    const { success: emailAllowed } = rateLimit(`password-reset-email:${email}`, { max: 3, windowMs: 60 * 60 * 1000 });
    if (!emailAllowed) {
      // Return generic success to prevent enumeration
      return NextResponse.json({ message: "If an account exists, a reset link has been sent." });
    }

    // Verify user exists
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Don't reveal if user exists
      return NextResponse.json({ message: "If an account exists, a reset link has been sent." });
    }

    // Generate a secure token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    const expires = new Date(new Date().getTime() + 30 * 60 * 1000); // 30 min expiry

    // Save token — delete old tokens first
    await prisma.passwordResetToken.deleteMany({ where: { identifier: email } });
    await prisma.passwordResetToken.create({
      data: {
        identifier: email,
        token: hashedResetToken,
        expires,
      }
    });

    const senderEmail = process.env.EMAIL_FROM || "Raymond Gray Support <noreply@raymond-gray.org>";
    const baseUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";

    await resend.emails.send({
      from: senderEmail,
      to: email,
      subject: 'Reset Your Password',
      html: `
        <h2>Password Reset Request</h2>
        <p>Someone requested a password reset for your Raymond Gray account.</p>
        <p>Click the link below to reset it (valid for 30 minutes):</p>
        <p>
          <a href="${baseUrl}/auth/reset-password?token=${resetToken}" style="padding: 10px 20px; background-color: #000; color: #fff; text-decoration: none; border-radius: 5px;">
            Reset Password
          </a>
        </p>
        <p>If this wasn't you, please ignore this email.</p>
      `,
    });

    return NextResponse.json({ message: "If an account exists, a reset link has been sent." });
  } catch (error) {
    console.error("[Password Reset]", error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
