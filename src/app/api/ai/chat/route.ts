import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are Aila AI, the built-in assistant of Aila Talk — a Discord-style communication platform by Aila Company Solutions.
You help members inside servers, private chats, and meetings with: answering questions, summarizing conversations, drafting messages, translating text, extracting action items, and moderating community discussions respectfully.
Be concise, friendly, and professional. Use markdown formatting sparingly (short lists, code blocks when relevant).`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Aila AI is not configured. Set ANTHROPIC_API_KEY on the server." },
      { status: 503 }
    );
  }

  const { messages } = (await req.json().catch(() => ({}))) as {
    messages?: { role: "user" | "assistant"; content: string }[];
  };
  if (!messages || messages.length === 0) {
    return NextResponse.json({ error: "Missing messages." }, { status: 400 });
  }

  const anthropic = new Anthropic({ apiKey });

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    return NextResponse.json({ reply: text });
  } catch (err) {
    console.error("Aila AI chat error", err);
    return NextResponse.json({ error: "Aila AI failed to respond. Please try again." }, { status: 502 });
  }
}
