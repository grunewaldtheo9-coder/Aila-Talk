import { NextRequest, NextResponse } from "next/server";
import { requireUser, UnauthorizedError } from "@/lib/api/requireUser";
import { AILA_MODEL, getAnthropicClient } from "@/lib/ai/anthropic";

interface SummarizeRequestBody {
  transcript: string;
  title?: string;
}

const SUMMARY_INSTRUCTIONS = `You are Aila AI summarizing a meeting transcript for Aila Talk.
Respond with strict JSON matching this TypeScript type, and nothing else:
{ "summary": string, "notes": string[], "tasks": { "title": string, "assignee"?: string }[] }`;

export async function POST(request: NextRequest) {
  try {
    await requireUser(request);
    const { transcript, title }: SummarizeRequestBody = await request.json();

    if (!transcript?.trim()) {
      return NextResponse.json({ error: "No transcript provided." }, { status: 400 });
    }

    const anthropic = getAnthropicClient();
    const response = await anthropic.messages.create({
      model: AILA_MODEL,
      max_tokens: 1024,
      system: SUMMARY_INSTRUCTIONS,
      messages: [
        {
          role: "user",
          content: `Meeting title: ${title ?? "Untitled meeting"}\n\nTranscript:\n${transcript}`,
        },
      ],
    });

    const text = response.content
      .filter((block): block is Extract<typeof block, { type: "text" }> => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    let parsed: { summary: string; notes: string[]; tasks: { title: string; assignee?: string }[] };
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { summary: text, notes: [], tasks: [] };
    }

    return NextResponse.json(parsed);
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("[ai/summarize]", error);
    return NextResponse.json({ error: "Aila AI is unavailable right now." }, { status: 500 });
  }
}
