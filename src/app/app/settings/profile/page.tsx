"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar } from "@/components/ui/Avatar";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { updateUserProfile } from "@/lib/firebase/firestore";

export default function ProfileSettingsPage() {
  const { user, profile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [customStatus, setCustomStatus] = useState(profile?.customStatus ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    setSaved(false);
    try {
      await updateUserProfile(user.uid, { displayName, bio, customStatus });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return null;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-white">My Profile</h1>

      <div className="rounded-2xl border border-aila-border bg-aila-surface p-6">
        <div className="mb-6 flex items-center gap-4">
          <Avatar name={profile.displayName} src={profile.avatarUrl} status={profile.status} size={72} />
          <div>
            <p className="font-semibold text-white">{profile.displayName}</p>
            <p className="text-sm text-aila-muted">@{profile.username}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Input label="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <Input
            label="Custom status"
            value={customStatus}
            onChange={(e) => setCustomStatus(e.target.value)}
            placeholder="What are you up to?"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-aila-muted">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-aila-border bg-aila-surface2 px-3 py-2.5 text-sm text-aila-text placeholder:text-aila-muted/60 focus:outline-none focus:ring-2 focus:ring-aila-primary/50"
              placeholder="Tell people a bit about yourself…"
            />
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={handleSave} loading={saving}>
              Save changes
            </Button>
            {saved && <span className="text-sm text-aila-success">Saved!</span>}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-aila-border bg-aila-surface p-6">
        <h2 className="mb-1 text-sm font-bold text-white">Account</h2>
        <p className="text-sm text-aila-muted">Email: {profile.email}</p>
        <p className="mt-1 text-sm text-aila-muted">
          Email verified: {profile.emailVerified ? "Yes" : "No"}
        </p>
      </div>
    </div>
  );
}
