"use client";

import { useState } from "react";
import { Settings as SettingsIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { inputClass, primaryButtonClass } from "@/components/auth/AuthCard";
import { useAuth } from "@/lib/auth/AuthContext";
import { updateUserProfile } from "@/lib/firestore/users";
import { Avatar } from "@/components/ui/Avatar";

export default function AccountSettingsPage() {
  const { profile, logout } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile?.displayName ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [customStatus, setCustomStatus] = useState(profile?.customStatus ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!profile) return null;

  async function save() {
    setSaving(true);
    try {
      await updateUserProfile(profile!.uid, { displayName, bio, customStatus });
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar icon={<SettingsIcon size={18} />} title="Account settings" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-lg space-y-6">
          <div className="flex items-center gap-4">
            <Avatar src={profile.avatarUrl} alt={profile.displayName} size={64} status={profile.status} />
            <div>
              <p className="text-base font-semibold">{profile.displayName}</p>
              <p className="text-sm text-aila-muted">@{profile.username}</p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-aila-muted">Display name</label>
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-aila-muted">Custom status</label>
            <input
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value)}
              className={inputClass}
              placeholder="What are you up to?"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-aila-muted">Biography</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              className={`${inputClass} resize-none`}
              placeholder="Tell people about yourself…"
            />
          </div>

          <button onClick={save} disabled={saving} className={primaryButtonClass}>
            {saving ? "Saving…" : saved ? "Saved!" : "Save changes"}
          </button>

          <div className="border-t border-aila-border pt-6">
            <button
              onClick={async () => {
                await logout();
                router.push("/login");
              }}
              className="rounded-lg border border-aila-danger/30 px-4 py-2 text-sm font-medium text-aila-danger transition hover:bg-aila-danger/10"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
