"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";
import { createMeeting } from "@/lib/firebase/firestore";
import type { MeetingKind } from "@/types";

const KIND_OPTIONS: { value: MeetingKind; label: string }[] = [
  { value: "team", label: "Company Meeting" },
  { value: "community", label: "Community Event" },
  { value: "private", label: "Private Meeting" },
  { value: "top-secret", label: "Top Secret" },
];

export function ScheduleMeetingModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<MeetingKind>("team");
  const [loading, setLoading] = useState(false);

  async function handleStart() {
    if (!user || !title.trim()) return;
    setLoading(true);
    try {
      const roomName = `meeting-${Date.now()}`;
      const meetingId = await createMeeting({
        title: title.trim(),
        kind,
        hostId: user.uid,
        participantIds: [user.uid],
        livekitRoomName: roomName,
      });
      onClose();
      router.push(`/app/meetings/${meetingId}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Start a meeting" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <Input
          label="Meeting title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Weekly sync"
        />
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-aila-muted">
            Meeting type
          </label>
          <div className="grid grid-cols-2 gap-2">
            {KIND_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setKind(opt.value)}
                className={`rounded-lg border p-2.5 text-left text-sm transition ${
                  kind === opt.value
                    ? "border-aila-primary bg-aila-primary/10 text-white"
                    : "border-aila-border text-aila-muted hover:bg-aila-surface2"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <Button onClick={handleStart} loading={loading} className="w-full">
          Start now
        </Button>
      </div>
    </Modal>
  );
}
