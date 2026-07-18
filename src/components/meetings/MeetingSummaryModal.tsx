"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { summarizeMeeting } from "@/lib/ai/client";
import { saveMeetingAiSummary } from "@/lib/firebase/firestore";
import type { MeetingSummaryResult } from "@/lib/ai/client";
import type { Meeting as MeetingType } from "@/types";

export function MeetingSummaryModal({
  meeting,
  onClose,
}: {
  meeting: MeetingType;
  onClose: () => void;
}) {
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<MeetingSummaryResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSummarize() {
    if (!transcript.trim()) return;
    setLoading(true);
    try {
      const summary = await summarizeMeeting(transcript, meeting.title);
      setResult(summary);
      await saveMeetingAiSummary(meeting.id, summary.summary, summary.notes, summary.tasks);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Aila AI meeting summary" onClose={onClose} maxWidth="max-w-lg">
      {!result ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-aila-muted">
            Paste notes or a transcript from this meeting and Aila AI will generate a summary,
            action items, and tasks.
          </p>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={8}
            placeholder="Paste meeting notes or transcript here…"
            className="w-full rounded-lg border border-aila-border bg-aila-surface2 p-3 text-sm text-aila-text placeholder:text-aila-muted/60 focus:outline-none focus:ring-2 focus:ring-aila-primary/50"
          />
          <Button onClick={handleSummarize} loading={loading} className="w-full">
            <Sparkles className="h-4 w-4" /> Generate summary
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-aila-muted">Summary</h3>
            <p className="text-sm text-aila-text">{result.summary}</p>
          </div>
          {result.notes.length > 0 && (
            <div>
              <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-aila-muted">Notes</h3>
              <ul className="list-inside list-disc space-y-1 text-sm text-aila-text">
                {result.notes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
            </div>
          )}
          {result.tasks.length > 0 && (
            <div>
              <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-aila-muted">Tasks created</h3>
              <ul className="space-y-1 text-sm text-aila-text">
                {result.tasks.map((task, i) => (
                  <li key={i} className="flex items-center justify-between rounded-md bg-aila-surface2 px-3 py-1.5">
                    <span>{task.title}</span>
                    {task.assignee && <span className="text-xs text-aila-muted">{task.assignee}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Button onClick={onClose} variant="secondary" className="w-full">
            Done
          </Button>
        </div>
      )}
    </Modal>
  );
}
