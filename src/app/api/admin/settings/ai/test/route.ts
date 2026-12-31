import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateAIText } from "@/lib/ai";

/**
 * POST — live-test the currently resolved AI configuration with a tiny prompt.
 * Returns which provider/model actually responded.
 */
export async function POST() {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await generateAIText({
    prompt: 'Reply with exactly the word: OK',
    maxTokens: 5,
    temperature: 0,
  });

  if (!result) {
    return NextResponse.json(
      { ok: false, message: "No AI provider responded. Check that a key is configured and valid." },
      { status: 200 }
    );
  }

  return NextResponse.json({
    ok: true,
    provider: result.provider,
    reply: result.text.slice(0, 80),
  });
}
