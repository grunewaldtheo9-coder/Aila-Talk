import { NextRequest, NextResponse } from "next/server";
import { requireUser, UnauthorizedError } from "@/lib/api/requireUser";
import { AILA_MODEL, getAnthropicClient } from "@/lib/ai/anthropic";

interface TranslateRequestBody {
  text: string;
  targetLanguage: string;
}

export async function POST(request: NextRequest) {
  try {
    await requireUser(request);
    const { text, targetLanguage }: TranslateRequestBody = await request.json();

    if (!text?.trim() || !targetLanguage?.trim()) {
      return NextResponse.json({ error: "Missing text or target language." }, { status: 400 });
    }

    const anthropic = getAnthropicClient();
    const response = await anthropic.messages.create({
      model: AILA_MODEL,
      max_tokens: 512,
      system:
        "You are Aila AI's translation engine. Translate the given text faithfully, preserving " +
        "tone and formatting. Respond with only the translated text, nothing else.",
      messages: [{ role: "user", content: `Translate to ${targetLanguage}:\n\n${text}` }],
    });

    const translated = response.content
      .filter((block): block is Extract<typeof block, { type: "text" }> => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    return NextResponse.json({ translated });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("[ai/translate]", error);
    return NextResponse.json({ error: "Aila AI is unavailable right now." }, { status: 500 });
  }
}
