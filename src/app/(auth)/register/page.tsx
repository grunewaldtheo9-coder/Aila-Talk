"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthCard, ErrorBanner, FieldLabel, inputClass, primaryButtonClass } from "@/components/auth/AuthCard";
import { useAuth } from "@/lib/auth/AuthContext";
import { friendlyAuthError } from "@/lib/auth/errors";

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(email, password, username);
      router.push("/verify-email");
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
      router.push("/app");
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Create your account" subtitle="Join Aila Talk in seconds">
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <FieldLabel>Username</FieldLabel>
          <input
            required
            minLength={3}
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, "_"))}
            className={inputClass}
            placeholder="aila_user"
          />
        </div>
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
        <div>
          <FieldLabel>Password</FieldLabel>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="At least 6 characters"
          />
        </div>
        <button type="submit" disabled={loading} className={primaryButtonClass}>
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-aila-border" />
        <span className="text-xs text-aila-muted">or</span>
        <div className="h-px flex-1 bg-aila-border" />
      </div>

      <button
        onClick={handleGoogle}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-aila-border bg-aila-bg px-4 py-2.5 text-sm font-medium text-aila-text transition hover:bg-aila-hover disabled:opacity-50"
      >
        Continue with Google
      </button>

      <p className="mt-6 text-center text-sm text-aila-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-aila-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
