"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthCard, ErrorBanner, FieldLabel, inputClass, primaryButtonClass } from "@/components/auth/AuthCard";
import { useAuth } from "@/lib/auth/AuthContext";
import { friendlyAuthError } from "@/lib/auth/errors";

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Reset your password" subtitle="We'll email you a reset link">
      <ErrorBanner message={error} />
      {sent ? (
        <div className="rounded-lg border border-aila-secondary/30 bg-aila-secondary/10 px-3.5 py-3 text-sm text-aila-secondary">
          If an account exists for {email}, a password reset link is on its way.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <FieldLabel>Email</FieldLabel>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@company.com"
            />
          </div>
          <button type="submit" disabled={loading} className={primaryButtonClass}>
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-aila-muted">
        <Link href="/login" className="font-medium text-aila-primary hover:underline">
          Back to login
        </Link>
      </p>
    </AuthCard>
  );
}
