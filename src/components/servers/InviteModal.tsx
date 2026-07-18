"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { AilaServer } from "@/types";

export function InviteModal({
  server,
  open,
  onClose,
}: {
  server: AilaServer;
  open: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(server.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Modal open={open} onClose={onClose} title={`Invite people to ${server.name}`}>
      <p className="mb-3 text-sm text-aila-muted">Share this invite code — anyone can join with it.</p>
      <div className="flex items-center gap-2 rounded-lg border border-aila-border bg-aila-bg px-3.5 py-2.5">
        <code className="flex-1 truncate text-sm text-aila-text">{server.inviteCode}</code>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 rounded-md bg-aila-primary px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </Modal>
  );
}
