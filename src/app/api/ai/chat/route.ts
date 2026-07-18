import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are Aila AI, the built-in assistant of Aila Talk — a Discord-style communication platform by Aila Company Solutions.
You help members inside servers, private chats, and meetings with: answering questions, summarizing conversations, drafting messages, translating text, extracting action items, and moderating community discussions respectfully.
Be concise, friendly, and professional. Use markdown formatting sparingly (short lists, code blocks when relevant).`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Aila AI is not configured. Set OPENAI_API_KEY on the server." },
      { status: 503 }
    );
  }

  const { messages } = (await req.json().catch(() => ({}))) as {
    messages?: { role: "user" | "assistant"; content: string }[];
  };
  if (!messages || messages.length === 0) {
    return NextResponse.json({ error: "Missing messages." }, { status: 400 });
  }

  const openai = new OpenAI({ apiKey });

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o",
      max_tokens: 1024,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    });

    const reply = response.choices[0]?.message?.content ?? "";
    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Aila AI chat error", err);
    return NextResponse.json({ error: "Aila AI failed to respond. Please try again." }, { status: 502 });
  }
}
