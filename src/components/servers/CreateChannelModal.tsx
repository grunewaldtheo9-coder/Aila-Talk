"use client";

import { useState } from "react";
import { Hash, Mic, ShieldAlert, Video } from "lucide-react";
import clsx from "clsx";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createChannel } from "@/lib/firebase/firestore";
import type { ChannelType } from "@/types";

const TYPES: { type: ChannelType; label: string; icon: React.ElementType }[] = [
  { type: "text", label: "Text", icon: Hash },
  { type: "voice", label: "Voice", icon: Mic },
  { type: "video", label: "Video", icon: Video },
  { type: "top-secret", label: "Top Secret", icon: ShieldAlert },
];

export function CreateChannelModal({
  serverId,
  categoryId,
  nextPosition,
  onClose,
}: {
  serverId: string;
  categoryId: string;
  nextPosition: number;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState<ChannelType>("text");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!name.trim()) return;
    setLoading(true);
    try {
      await createChannel(
        serverId,
        categoryId,
        name.trim().toLowerCase().replace(/\s+/g, "-"),
        type,
        nextPosition,
        type === "top-secret"
      );
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Create channel" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-aila-muted">
            Channel type
          </label>
          <div className="grid grid-cols-2 gap-2">
            {TYPES.map(({ type: t, label, icon: Icon }) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={clsx(
                  "flex items-center gap-2 rounded-lg border p-2.5 text-sm transition",
                  type === t
                    ? "border-aila-primary bg-aila-primary/10 text-white"
                    : "border-aila-border text-aila-muted hover:bg-aila-surface2"
                )}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Channel name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="new-channel"
        />

        <Button onClick={handleCreate} loading={loading} className="w-full">
          Create channel
        </Button>
      </div>
    </Modal>
  );
}
