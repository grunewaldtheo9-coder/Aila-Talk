"use client";

import { useRef, useState, useEffect } from "react";
import { Sparkles, Send, X, Loader2 } from "lucide-react";
import clsx from "clsx";
import { askAilaAI, type AilaChatMessage } from "@/lib/ai/client";

interface AilaAssistantPanelProps {
  context: "server" | "dm" | "meeting";
  onClose: () => void;
}

const SUGGESTIONS = [
  "Summarize this conversation",
  "Draft a friendly reply",
  "Translate my last message to Spanish",
  "Create a task from this discussion",
];

export function AilaAssistantPanel({ context, onClose }: AilaAssistantPanelProps) {
  const [messages, setMessages] = useState<AilaChatMessage[]>([
    {
      role: "assistant",
      content: "Hi, I'm Aila AI. Ask me anything, or try one of the suggestions below.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || loading) return;
    const next: AilaChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const reply = await askAilaAI(next, context);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I ran into an issue answering that. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full w-80 flex-col border-l border-aila-border bg-aila-surface animate-slide-up">
      <div className="flex items-center justify-between border-b border-aila-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-aila-primary to-aila-accent">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm font-semibold text-white">Aila AI</span>
        </div>
        <button
          onClick={onClose}
          className="rounded p-1 text-aila-muted hover:bg-aila-surface3 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={clsx(
              "max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed",
              message.role === "assistant"
                ? "bg-aila-surface3 text-aila-text"
                : "ml-auto bg-aila-primary text-white"
            )}
          >
            {message.content}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-aila-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Aila AI is thinking…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 px-4 pb-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => send(suggestion)}
              className="rounded-full border border-aila-border px-2.5 py-1 text-xs text-aila-muted hover:border-aila-primary hover:text-aila-text"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 border-t border-aila-border p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message Aila AI…"
          className="flex-1 rounded-lg border border-aila-border bg-aila-surface2 px-3 py-2 text-sm text-aila-text placeholder:text-aila-muted/60 focus:outline-none focus:ring-2 focus:ring-aila-primary/50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-aila-primary text-white disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
