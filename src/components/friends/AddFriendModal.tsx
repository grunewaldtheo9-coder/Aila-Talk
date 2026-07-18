"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { inputClass, primaryButtonClass } from "@/components/auth/AuthCard";
import { sendFriendRequest } from "@/lib/firestore/friends";
import { useAuth } from "@/lib/auth/AuthContext";

export function AddFriendModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile } = useAuth();
  const [username, setUsername] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      await sendFriendRequest(profile.uid, username.trim());
      setStatus(`Friend request sent to @${username.trim()}.`);
      setUsername("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add friend">
      <p className="mb-4 text-sm text-aila-muted">You can add friends by their Aila Talk username.</p>
      {error && (
        <div className="mb-4 rounded-lg border border-aila-danger/30 bg-aila-danger/10 px-3.5 py-2.5 text-sm text-aila-danger">
          {error}
        </div>
      )}
      {status && (
        <div className="mb-4 rounded-lg border border-aila-secondary/30 bg-aila-secondary/10 px-3.5 py-2.5 text-sm text-aila-secondary">
          {status}
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={inputClass}
          placeholder="username"
        />
        <button type="submit" disabled={loading} className={`${primaryButtonClass} w-auto shrink-0 px-5`}>
          Send
        </button>
      </form>
    </Modal>
  );
}
