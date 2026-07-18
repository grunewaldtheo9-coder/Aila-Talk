"use client";

import { ShieldCheck, Lock, Eye, KeyRound } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { useAuth } from "@/lib/auth/AuthContext";
import { updateUserProfile } from "@/lib/firestore/users";

function ToggleRow({
  icon,
  title,
  description,
  checked,
  onChange,
  badge,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  badge?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-aila-border bg-aila-panel p-4">
      <div className="flex gap-3">
        <div className="mt-0.5 text-aila-primary">{icon}</div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium">{title}</p>
            {badge && (
              <span className="rounded-full bg-aila-warning/15 px-2 py-0.5 text-[10px] font-semibold text-aila-warning">
                {badge}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-aila-muted">{description}</p>
        </div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-aila-primary" : "bg-aila-hover"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function SecurityDashboardPage() {
  const { profile, firebaseUser } = useAuth();

  if (!profile) return null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar icon={<ShieldCheck size={18} />} title="Security dashboard" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="rounded-lg border border-aila-border bg-aila-panel p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-aila-muted">Account</p>
            <div className="mt-3 space-y-1 text-sm">
              <p>
                Email: <span className="text-aila-muted">{firebaseUser?.email}</span>
              </p>
              <p>
                Email verified:{" "}
                <span className={firebaseUser?.emailVerified ? "text-aila-online" : "text-aila-warning"}>
                  {firebaseUser?.emailVerified ? "Yes" : "No — check your inbox"}
                </span>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-aila-muted">Privacy & protection</p>
            <ToggleRow
              icon={<Eye size={18} />}
              title="Notifications"
              description="Receive notifications for mentions, messages, and invites."
              checked={profile.settings.notifications}
              onChange={(v) => updateUserProfile(profile.uid, { settings: { ...profile.settings, notifications: v } })}
            />
            <ToggleRow
              icon={<Lock size={18} />}
              title="Restrict private room access"
              description="Only members with the 'Access private rooms' permission can enter Top Secret and private channels — enforced on every server."
              checked
              onChange={() => {}}
            />
            <ToggleRow
              icon={<KeyRound size={18} />}
              title="Two-factor authentication"
              description="Add an extra verification step when signing in. Coming soon to Aila Talk."
              checked={false}
              onChange={() => {}}
              badge="Coming soon"
            />
          </div>

          <div className="rounded-lg border border-aila-border bg-aila-panel p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-aila-muted">Security checklist</p>
            <ul className="mt-3 space-y-2 text-sm text-aila-muted">
              <li>✓ Server-side session verification on every voice, video, and chat token request</li>
              <li>✓ Role-based access control for channels and Top Secret rooms</li>
              <li>✓ Firestore security rules scoped to server membership</li>
              <li>✓ Secrets kept server-side only — never shipped to the browser</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
