"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, Lock, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

function StatusRow({
  label,
  description,
  ok,
}: {
  label: string;
  description: string;
  ok: boolean;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-aila-border/60 py-4 last:border-0">
      {ok ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-aila-success" />
      ) : (
        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-aila-danger" />
      )}
      <div>
        <p className="text-sm font-medium text-aila-text">{label}</p>
        <p className="text-xs text-aila-muted">{description}</p>
      </div>
    </div>
  );
}

export default function SecurityDashboardPage() {
  const { user, profile } = useAuth();

  const providers = user?.providerData.map((p) => p.providerId) ?? [];
  const hasGoogle = providers.includes("google.com");
  const hasPassword = providers.includes("password");

  return (
    <div className="scrollbar-thin flex-1 overflow-y-auto p-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/app/settings/security"
          className="mb-6 flex items-center gap-1.5 text-sm text-aila-muted hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to settings
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-aila-primary/15">
            <ShieldCheck className="h-6 w-6 text-aila-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Security Dashboard</h1>
            <p className="text-sm text-aila-muted">A snapshot of your Aila Talk account protection.</p>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-aila-border bg-aila-surface p-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-aila-muted">
            Account protection
          </h2>
          <StatusRow
            label="Email verified"
            description="A verified email helps us confirm it's really you."
            ok={!!profile?.emailVerified}
          />
          <StatusRow
            label="Password sign-in"
            description={hasPassword ? "Password authentication is enabled." : "No password set — using Google sign-in only."}
            ok={hasPassword}
          />
          <StatusRow
            label="Google sign-in"
            description={hasGoogle ? "Google sign-in is linked to your account." : "Google sign-in is not linked."}
            ok={hasGoogle}
          />
          <StatusRow
            label="Firebase Authentication"
            description="Your identity is managed securely by Firebase Authentication."
            ok
          />
        </div>

        <div className="mb-6 rounded-2xl border border-aila-border bg-aila-surface p-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-aila-muted">
            Private communication modes
          </h2>
          <div className="flex items-start gap-3 py-2">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-aila-success" />
            <div>
              <p className="text-sm font-medium text-aila-text">Encrypted transport</p>
              <p className="text-xs text-aila-muted">
                All chat, voice, and video traffic is encrypted in transit via Stream Chat and LiveKit.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 py-2">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-aila-topsecret" />
            <div>
              <p className="text-sm font-medium text-aila-text">Top Secret rooms</p>
              <p className="text-xs text-aila-muted">
                Access is restricted to explicitly invited members and enforced server-side on every join.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-aila-border bg-aila-surface p-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-aila-muted">Recommendations</h2>
          <ul className="list-inside list-disc space-y-1 text-sm text-aila-muted">
            {!profile?.emailVerified && <li>Verify your email address.</li>}
            {!hasPassword && <li>Set a password as a backup sign-in method.</li>}
            <li>Review roles and permissions on servers you own.</li>
            <li>Rotate Top Secret room invitations periodically.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
