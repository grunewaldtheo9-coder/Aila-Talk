import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const SUMMARY_PROMPT = `You are Aila AI. Summarize the following meeting or conversation transcript for Aila Talk users.
Return three sections in markdown:
### Summary
A short paragraph overview.
### Key Notes
Bullet points of important discussion points.
### Action Items
A checklist ("- [ ] ...") of concrete tasks and who they're assigned to, if mentioned.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Aila AI is not configured. Set ANTHROPIC_API_KEY on the server." },
      { status: 503 }
    );
  }

  const { transcript, title } = (await req.json().catch(() => ({}))) as {
    transcript?: string;
    title?: string;
  };
  if (!transcript) {
    return NextResponse.json({ error: "Missing transcript." }, { status: 400 });
  }

  const anthropic = new Anthropic({ apiKey });

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 1024,
      system: SUMMARY_PROMPT,
      messages: [
        {
          role: "user",
          content: `Meeting title: ${title ?? "Untitled"}\n\nTranscript:\n${transcript}`,
        },
      ],
    });

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    return NextResponse.json({ summary: text });
  } catch (err) {
    console.error("Aila AI summarize error", err);
    return NextResponse.json({ error: "Aila AI failed to summarize. Please try again." }, { status: 502 });
  }
}
