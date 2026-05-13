import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { rateLimit } from "@/lib/rate-limit";
import crypto from "crypto";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")
    ?? "unknown";
  const { success } = rateLimit(`reset-confirm:${ip}`, { max: 5, windowMs: 15 * 60 * 1000 });
  if (!success) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const result = resetPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
    }

    const { token, password } = result.data;
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Use a transaction for atomicity
    const reset = await prisma.$transaction(async (tx) => {
      const record = await tx.passwordResetToken.findUnique({
        where: { token: hashedToken },
      });

      if (!record) return null;

      if (new Date() > record.expires) {
        await tx.passwordResetToken.delete({ where: { token: hashedToken } });
        return null;
      }

      const hashedPassword = await hash(password, 12);

      await tx.user.update({
        where: { email: record.identifier },
        data: { password: hashedPassword },
      });

      await tx.passwordResetToken.delete({ where: { token: hashedToken } });

      return true;
    });

    if (!reset) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 });
    }

    return NextResponse.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("[Reset Password Confirm]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
