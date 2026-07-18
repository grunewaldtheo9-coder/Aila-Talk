import { NextRequest, NextResponse } from "next/server";
import { requireUser, UnauthorizedError } from "@/lib/api/requireUser";
import { AILA_MODEL, AILA_SYSTEM_PROMPT, getAnthropicClient } from "@/lib/ai/anthropic";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  messages: ChatMessage[];
  context?: "server" | "dm" | "meeting";
}

export async function POST(request: NextRequest) {
  try {
    await requireUser(request);
    const { messages, context = "dm" }: ChatRequestBody = await request.json();

    if (!messages?.length) {
      return NextResponse.json({ error: "No messages provided." }, { status: 400 });
    }

    const anthropic = getAnthropicClient();
    const response = await anthropic.messages.create({
      model: AILA_MODEL,
      max_tokens: 1024,
      system: `${AILA_SYSTEM_PROMPT}\n\nCurrent context: ${context}.`,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });

    const text = response.content
      .filter((block): block is Extract<typeof block, { type: "text" }> => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    return NextResponse.json({ reply: text });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("[ai/chat]", error);
    return NextResponse.json({ error: "Aila AI is unavailable right now." }, { status: 500 });
  }
}
