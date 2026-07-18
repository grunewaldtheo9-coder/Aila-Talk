"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import type { AilaServer } from "@/types";

export function InviteModal({ server, onClose }: { server: AilaServer; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(server.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal title={`Invite friends to ${server.name}`} onClose={onClose}>
      <p className="mb-3 text-sm text-aila-muted">
        Share this invite code. Anyone with it can join{" "}
        <span className="text-aila-text">{server.name}</span>.
      </p>
      <div className="flex items-center gap-2">
        <div className="flex-1 rounded-lg border border-aila-border bg-aila-surface2 px-3 py-2.5 font-mono text-sm text-aila-text">
          {server.inviteCode}
        </div>
        <Button onClick={handleCopy} variant="secondary" size="md">
          {copied ? <Check className="h-4 w-4 text-aila-success" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>
    </Modal>
  );
}
