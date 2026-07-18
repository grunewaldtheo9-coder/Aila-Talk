import { NextRequest, NextResponse } from "next/server";
import { requireUser, UnauthorizedError } from "@/lib/api/requireUser";
import { AILA_MODEL, getAnthropicClient } from "@/lib/ai/anthropic";

interface ModerateRequestBody {
  message: string;
}

const MODERATION_INSTRUCTIONS = `You are Aila AI's smart moderation system for Aila Talk communities.
Classify the message and respond with strict JSON only:
{ "flagged": boolean, "category": "harassment" | "spam" | "hate" | "nsfw" | "none", "reason": string }`;

export async function POST(request: NextRequest) {
  try {
    await requireUser(request);
    const { message }: ModerateRequestBody = await request.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: "No message provided." }, { status: 400 });
    }

    const anthropic = getAnthropicClient();
    const response = await anthropic.messages.create({
      model: AILA_MODEL,
      max_tokens: 256,
      system: MODERATION_INSTRUCTIONS,
      messages: [{ role: "user", content: message }],
    });

    const text = response.content
      .filter((block): block is Extract<typeof block, { type: "text" }> => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    let parsed: { flagged: boolean; category: string; reason: string };
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { flagged: false, category: "none", reason: "Unable to parse moderation result." };
    }

    return NextResponse.json(parsed);
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("[ai/moderate]", error);
    return NextResponse.json({ error: "Aila AI is unavailable right now." }, { status: 500 });
  }
}
