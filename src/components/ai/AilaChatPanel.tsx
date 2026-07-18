"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, SendHorizonal } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { appendAiHistory, subscribeToAiHistory } from "@/lib/firestore/aiHistory";
import type { AiHistoryEntry, AiHistoryScope } from "@/types";

const SUGGESTIONS = [
  "Summarize this conversation",
  "Draft a friendly announcement message",
  "Translate my last message to Spanish",
  "Extract action items from this thread",
];

export function AilaChatPanel({ scope, scopeId }: { scope: AiHistoryScope; scopeId: string }) {
  const { profile } = useAuth();
  const [history, setHistory] = useState<AiHistoryEntry[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile) return;
    return subscribeToAiHistory(profile.uid, scopeId, setHistory);
  }, [profile, scopeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  async function send(message?: string) {
    const text = (message ?? input).trim();
    if (!text || !profile || sending) return;
    setInput("");
    setError(null);
    setSending(true);
    try {
      await appendAiHistory(profile.uid, scope, scopeId, "user", text);
      const conversation = [...history, { role: "user" as const, content: text }].map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Aila AI failed to respond.");
      await appendAiHistory(profile.uid, scope, scopeId, "assistant", data.reply);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {history.length === 0 && (
          <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-aila-gradient text-white shadow-glow">
              <Sparkles size={26} />
            </div>
            <h2 className="text-lg font-semibold">Ask Aila AI anything</h2>
            <p className="text-sm text-aila-muted">
              I can summarize conversations, draft messages, translate text, extract tasks, and help moderate your
              community — right here.
            </p>
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-lg border border-aila-border bg-aila-panel px-3.5 py-2.5 text-left text-xs text-aila-muted transition hover:border-aila-primary/50 hover:text-aila-text"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mx-auto flex max-w-2xl flex-col gap-4">
          {history.map((entry) => (
            <div key={entry.id} className={`flex ${entry.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  entry.role === "user"
                    ? "bg-aila-primary text-white"
                    : "border border-aila-border bg-aila-panel text-aila-text"
                }`}
              >
                {entry.content}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl border border-aila-border bg-aila-panel px-4 py-2.5">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-aila-muted [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-aila-muted [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-aila-muted" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {error && <p className="px-6 pb-2 text-center text-xs text-aila-danger">{error}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="mx-auto mb-6 flex w-full max-w-2xl items-center gap-2 rounded-xl border border-aila-border bg-aila-panel px-3 py-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message Aila AI…"
          className="flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-aila-muted/60"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-aila-gradient text-white transition hover:opacity-90 disabled:opacity-40"
        >
          <SendHorizonal size={15} />
        </button>
      </form>
    </div>
  );
}
