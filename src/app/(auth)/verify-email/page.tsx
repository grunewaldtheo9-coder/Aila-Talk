"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { AuthCard, primaryButtonClass } from "@/components/auth/AuthCard";
import { useAuth } from "@/lib/auth/AuthContext";

export default function VerifyEmailPage() {
  const { firebaseUser, resendVerification, logout } = useAuth();
  const router = useRouter();
  const [sent, setSent] = useState(false);

  return (
    <AuthCard title="Verify your email" subtitle="One more step before you can join Aila Talk">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-aila-primary/15 text-aila-primary">
          <MailCheck size={26} />
        </div>
        <p className="text-sm text-aila-muted">
          We sent a verification link to <span className="text-aila-text">{firebaseUser?.email ?? "your email"}</span>.
          Click the link, then continue below.
        </p>

        <button
          onClick={() => router.push("/app")}
          className={`${primaryButtonClass} mt-6`}
        >
          I've verified — continue
        </button>

        <button
          onClick={async () => {
            await resendVerification();
            setSent(true);
          }}
          className="mt-3 text-sm text-aila-primary hover:underline"
        >
          {sent ? "Verification email sent" : "Resend verification email"}
        </button>

        <button onClick={() => logout()} className="mt-4 text-xs text-aila-muted hover:text-aila-text">
          Log out
        </button>
      </div>
    </AuthCard>
  );
}
