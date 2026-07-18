"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";
import { resendVerificationEmail, logout } from "@/lib/firebase/auth";

export default function VerifyEmailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleResend() {
    if (!user) return;
    setLoading(true);
    try {
      await resendVerificationEmail(user);
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleContinue() {
    await user?.reload();
    if (user?.emailVerified) {
      router.push("/app");
    } else {
      router.refresh();
    }
  }

  async function handleSignOut() {
    await logout();
    router.push("/login");
  }

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-aila-primary/15 text-aila-primary">
        <MailCheck className="h-7 w-7" />
      </div>
      <div>
        <h1 className="text-xl font-bold text-white">Verify your email</h1>
        <p className="mt-2 text-sm text-aila-muted">
          We sent a verification link to <span className="text-aila-text">{user?.email}</span>.
          Click the link, then continue below.
        </p>
      </div>

      {sent && (
        <div className="w-full rounded-md border border-aila-success/40 bg-aila-success/10 px-3 py-2 text-sm text-aila-success">
          Verification email resent.
        </div>
      )}

      <div className="flex w-full flex-col gap-3">
        <Button onClick={handleContinue} className="w-full">
          I&apos;ve verified my email
        </Button>
        <Button variant="secondary" onClick={handleResend} loading={loading} className="w-full">
          Resend verification email
        </Button>
        <Button variant="ghost" onClick={handleSignOut} className="w-full">
          Sign out
        </Button>
      </div>
    </div>
  );
}
