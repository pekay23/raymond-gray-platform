import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { verifyTokenSchema } from "@/lib/validations/auth";
import crypto from "crypto";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")
    ?? "unknown";
  const { success } = rateLimit(`verify:${ip}`, { max: 10 });
  if (!success) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const result = verifyTokenSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { token } = result.data;
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Use a transaction for atomicity — prevents race conditions
    const verified = await prisma.$transaction(async (tx) => {
      const record = await tx.verificationToken.findUnique({
        where: { token: hashedToken },
      });

      if (!record) return null;

      if (new Date() > record.expires) {
        // Clean up expired token
        await tx.verificationToken.delete({ where: { token: hashedToken } });
        return null;
      }

      const user = await tx.user.findUnique({ where: { email: record.identifier } });
      if (!user) return null;

      await tx.user.update({
        where: { email: record.identifier },
        data: { emailVerified: new Date() },
      });

      await tx.verificationToken.delete({ where: { token: hashedToken } });

      return true;
    });

    if (!verified) {
      return NextResponse.json({ error: "Invalid or expired verification link." }, { status: 400 });
    }

    return NextResponse.json({ message: "Email verified successfully" });
  } catch (error) {
    console.error("[Verify]", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
