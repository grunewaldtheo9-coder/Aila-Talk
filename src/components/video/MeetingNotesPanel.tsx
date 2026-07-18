"use client";

import { useState } from "react";
import { FileText, Sparkles } from "lucide-react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { meetingsCol } from "@/lib/firestore/collections";
import type { Meeting } from "@/types";

export function MeetingNotesPanel({ meeting }: { meeting: Meeting }) {
  const [notesInput, setNotesInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  async function addNote() {
    if (!notesInput.trim()) return;
    await updateDoc(doc(meetingsCol(), meeting.id), {
      notes: [...(meeting.notes ?? []), notesInput.trim()],
    });
    setNotesInput("");
  }

  async function generateSummary() {
    setGenerating(true);
    setSummaryError(null);
    try {
      const transcript = (meeting.notes ?? []).join("\n") || "No notes were captured for this meeting.";
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, title: meeting.title }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to generate summary.");
      await updateDoc(doc(db, "meetings", meeting.id), { summary: data.summary });
    } catch (err) {
      setSummaryError((err as Error).message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="flex w-80 shrink-0 flex-col border-l border-aila-border bg-aila-sidebar">
      <div className="flex items-center gap-2 border-b border-aila-border/60 px-4 py-3">
        <FileText size={16} className="text-aila-muted" />
        <span className="text-sm font-semibold">Notes & Aila AI summary</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-aila-muted">Notes</p>
        <ul className="mb-4 space-y-1.5">
          {(meeting.notes ?? []).map((note, i) => (
            <li key={i} className="rounded-md bg-aila-panel px-3 py-2 text-sm text-aila-text">
              {note}
            </li>
          ))}
          {(meeting.notes ?? []).length === 0 && (
            <li className="text-sm text-aila-muted">Jot down key points as you talk.</li>
          )}
        </ul>
        <div className="flex gap-2">
          <input
            value={notesInput}
            onChange={(e) => setNotesInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addNote()}
            placeholder="Add a note…"
            className="flex-1 rounded-lg border border-aila-border bg-aila-bg px-3 py-2 text-sm outline-none focus:border-aila-primary"
          />
          <button
            onClick={addNote}
            className="rounded-lg bg-aila-hover px-3 py-2 text-xs font-medium text-aila-text hover:bg-aila-hover/70"
          >
            Add
          </button>
        </div>

        <button
          onClick={generateSummary}
          disabled={generating}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-aila-gradient px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          <Sparkles size={15} />
          {generating ? "Aila AI is summarizing…" : "Generate AI summary"}
        </button>
        {summaryError && <p className="mt-2 text-xs text-aila-danger">{summaryError}</p>}

        {meeting.summary && (
          <div className="mt-4 whitespace-pre-wrap rounded-lg border border-aila-primary/30 bg-aila-primary/5 p-3 text-sm leading-relaxed text-aila-text">
            {meeting.summary}
          </div>
        )}
      </div>
    </div>
  );
}
