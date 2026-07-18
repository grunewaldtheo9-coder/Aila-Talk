"use client";

import { useState } from "react";
import { Hash, Lock, Mic, ShieldAlert, Video } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { inputClass, primaryButtonClass } from "@/components/auth/AuthCard";
import { createChannel } from "@/lib/firestore/servers";
import { useServerData } from "@/hooks/useServerData";
import { useUsersProfiles } from "@/hooks/useUsersProfiles";
import type { AilaChannel } from "@/types";
import clsx from "clsx";

const TYPES: { value: AilaChannel["type"]; label: string; icon: typeof Hash }[] = [
  { value: "text", label: "Text", icon: Hash },
  { value: "voice", label: "Voice", icon: Mic },
  { value: "video", label: "Video", icon: Video },
];

export function CreateChannelModal({
  serverId,
  categoryId,
  open,
  onClose,
}: {
  serverId: string;
  categoryId: string;
  open: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState<AilaChannel["type"]>("text");
  const [isPrivate, setIsPrivate] = useState(false);
  const [isTopSecret, setIsTopSecret] = useState(false);
  const [allowedUserIds, setAllowedUserIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const { members } = useServerData(serverId);
  const memberProfiles = useUsersProfiles(members.map((m) => m.uid));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await createChannel(serverId, categoryId, name, type, {
        isPrivate: isPrivate || isTopSecret,
        isTopSecret,
        allowedUserIds: isTopSecret ? allowedUserIds : undefined,
      });
      onClose();
      setName("");
      setIsTopSecret(false);
      setAllowedUserIds([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Create channel" maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-aila-muted">Channel type</label>
          <div className="flex gap-2">
            {TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setType(t.value)}
                className={clsx(
                  "flex flex-1 flex-col items-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-medium transition",
                  type === t.value
                    ? "border-aila-primary bg-aila-primary/10 text-aila-primary"
                    : "border-aila-border text-aila-muted hover:bg-aila-hover"
                )}
              >
                <t.icon size={16} />
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-aila-muted">Channel name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="new-channel"
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-aila-muted">
          <input
            type="checkbox"
            checked={isPrivate}
            disabled={isTopSecret}
            onChange={(e) => setIsPrivate(e.target.checked)}
            className="h-4 w-4 rounded border-aila-border bg-aila-bg accent-aila-primary"
          />
          <Lock size={13} /> Private channel
        </label>

        {type !== "text" && (
          <div className="rounded-lg border border-aila-warning/30 bg-aila-warning/5 p-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-aila-warning">
              <input
                type="checkbox"
                checked={isTopSecret}
                onChange={(e) => setIsTopSecret(e.target.checked)}
                className="h-4 w-4 rounded border-aila-border bg-aila-bg accent-aila-warning"
              />
              <ShieldAlert size={14} /> Top Secret room
            </label>
            <p className="mt-1 text-xs text-aila-muted">
              Restrict this voice/video room to specific members — only selected users can join.
            </p>
            {isTopSecret && (
              <div className="mt-3 max-h-36 space-y-1 overflow-y-auto rounded-md border border-aila-border bg-aila-bg p-2">
                {members.map((m) => {
                  const p = memberProfiles[m.uid];
                  if (!p) return null;
                  const checked = allowedUserIds.includes(m.uid);
                  return (
                    <label key={m.uid} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-sm hover:bg-aila-hover">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setAllowedUserIds((prev) =>
                            e.target.checked ? [...prev, m.uid] : prev.filter((id) => id !== m.uid)
                          )
                        }
                        className="h-3.5 w-3.5 rounded border-aila-border bg-aila-bg accent-aila-primary"
                      />
                      {p.displayName}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <button type="submit" disabled={loading} className={primaryButtonClass}>
          {loading ? "Creating…" : "Create channel"}
        </button>
      </form>
    </Modal>
  );
}
