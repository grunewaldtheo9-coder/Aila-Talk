"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { updateUserProfile } from "@/lib/firebase/firestore";
import type { UserProfile } from "@/types";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-aila-primary" : "bg-aila-surface3"}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`}
      />
    </button>
  );
}

export default function PrivacySettingsPage() {
  const { user, profile } = useAuth();
  const [privacy, setPrivacy] = useState<UserProfile["settings"]["privacy"] | null>(
    profile?.settings.privacy ?? null
  );
  const [saving, setSaving] = useState(false);

  if (!privacy) return null;

  async function handleChange(key: keyof UserProfile["settings"]["privacy"], value: boolean) {
    if (!user) return;
    const next = { ...privacy!, [key]: value };
    setPrivacy(next);
    setSaving(true);
    try {
      await updateUserProfile(user.uid, {
        settings: { ...profile!.settings, privacy: next },
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-white">Privacy Settings</h1>

      <div className="divide-y divide-aila-border rounded-2xl border border-aila-border bg-aila-surface">
        <div className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm font-medium text-aila-text">Allow DMs from server members</p>
            <p className="text-xs text-aila-muted">
              Let members of servers you share receive your messages directly.
            </p>
          </div>
          <Toggle
            checked={privacy.allowDMsFromServerMembers}
            onChange={(v) => handleChange("allowDMsFromServerMembers", v)}
          />
        </div>
        <div className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm font-medium text-aila-text">Allow friend requests</p>
            <p className="text-xs text-aila-muted">Anyone can send you a friend request.</p>
          </div>
          <Toggle
            checked={privacy.allowFriendRequests}
            onChange={(v) => handleChange("allowFriendRequests", v)}
          />
        </div>
        <div className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm font-medium text-aila-text">Show online status</p>
            <p className="text-xs text-aila-muted">Display your presence to other members.</p>
          </div>
          <Toggle
            checked={privacy.showOnlineStatus}
            onChange={(v) => handleChange("showOnlineStatus", v)}
          />
        </div>
      </div>

      {saving && <p className="text-xs text-aila-muted">Saving…</p>}
    </div>
  );
}
