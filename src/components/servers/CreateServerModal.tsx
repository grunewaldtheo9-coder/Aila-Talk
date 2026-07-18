"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { inputClass, primaryButtonClass } from "@/components/auth/AuthCard";
import { createServer, joinServerByInvite } from "@/lib/firestore/servers";
import { useAuth } from "@/lib/auth/AuthContext";

export function CreateServerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"create" | "join">("create");
  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    setError(null);
    try {
      if (mode === "create") {
        const serverId = await createServer(profile.uid, name.trim());
        onClose();
        router.push(`/app/servers/${serverId}`);
      } else {
        const serverId = await joinServerByInvite(profile.uid, inviteCode.trim());
        onClose();
        router.push(`/app/servers/${serverId}`);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={mode === "create" ? "Create a server" : "Join a server"}>
      <div className="mb-5 flex rounded-lg border border-aila-border bg-aila-bg p-1">
        <button
          onClick={() => setMode("create")}
          className={`flex-1 rounded-md py-1.5 text-sm font-medium transition ${
            mode === "create" ? "bg-aila-primary text-white" : "text-aila-muted"
          }`}
        >
          Create
        </button>
        <button
          onClick={() => setMode("join")}
          className={`flex-1 rounded-md py-1.5 text-sm font-medium transition ${
            mode === "join" ? "bg-aila-primary text-white" : "text-aila-muted"
          }`}
        >
          Join with invite
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-aila-danger/30 bg-aila-danger/10 px-3.5 py-2.5 text-sm text-aila-danger">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "create" ? (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-aila-muted">Server name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              placeholder="Aila Company Server"
            />
          </div>
        ) : (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-aila-muted">Invite code</label>
            <input
              required
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              className={inputClass}
              placeholder="e.g. a1b2c3d"
            />
          </div>
        )}
        <button type="submit" disabled={loading} className={primaryButtonClass}>
          {loading ? "Please wait…" : mode === "create" ? "Create server" : "Join server"}
        </button>
      </form>
    </Modal>
  );
}
