"use client";

import { authFetch } from "@/lib/api/authFetch";

export interface AilaChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function askAilaAI(
  messages: AilaChatMessage[],
  context: "server" | "dm" | "meeting" = "dm"
): Promise<string> {
  const res = await authFetch("/api/ai/chat", {
    method: "POST",
    body: JSON.stringify({ messages, context }),
  });
  if (!res.ok) throw new Error("Aila AI request failed.");
  const data = await res.json();
  return data.reply as string;
}

export interface MeetingSummaryResult {
  summary: string;
  notes: string[];
  tasks: { title: string; assignee?: string }[];
}

export async function summarizeMeeting(
  transcript: string,
  title?: string
): Promise<MeetingSummaryResult> {
  const res = await authFetch("/api/ai/summarize", {
    method: "POST",
    body: JSON.stringify({ transcript, title }),
  });
  if (!res.ok) throw new Error("Aila AI summarization failed.");
  return res.json();
}

export async function translateText(text: string, targetLanguage: string): Promise<string> {
  const res = await authFetch("/api/ai/translate", {
    method: "POST",
    body: JSON.stringify({ text, targetLanguage }),
  });
  if (!res.ok) throw new Error("Aila AI translation failed.");
  const data = await res.json();
  return data.translated as string;
}

export interface ModerationResult {
  flagged: boolean;
  category: string;
  reason: string;
}

export async function moderateMessage(message: string): Promise<ModerationResult> {
  const res = await authFetch("/api/ai/moderate", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error("Aila AI moderation failed.");
  return res.json();
}
