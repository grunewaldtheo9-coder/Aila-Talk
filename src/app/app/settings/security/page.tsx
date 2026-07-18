"use client";

import { useState } from "react";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default function SecuritySettingsPage() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !user.email) return;
    setLoading(true);
    setMessage(null);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      setMessage({ type: "success", text: "Password updated successfully." });
      setCurrentPassword("");
      setNewPassword("");
    } catch {
      setMessage({ type: "error", text: "Couldn't update your password. Check your current password." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-white">Security</h1>

      <div className="rounded-2xl border border-aila-border bg-aila-surface p-6">
        <h2 className="mb-4 text-sm font-bold text-white">Change password</h2>
        <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
          <Input
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <Input
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={6}
            required
          />
          {message && (
            <p className={`text-sm ${message.type === "success" ? "text-aila-success" : "text-aila-danger"}`}>
              {message.text}
            </p>
          )}
          <Button type="submit" loading={loading} className="w-fit">
            Update password
          </Button>
        </form>
      </div>

      <Link
        href="/app/security-dashboard"
        className="flex items-center gap-3 rounded-2xl border border-aila-border bg-aila-surface p-5 hover:border-aila-primary"
      >
        <ShieldCheck className="h-6 w-6 text-aila-primary" />
        <div>
          <p className="text-sm font-semibold text-white">Security Dashboard</p>
          <p className="text-xs text-aila-muted">
            Review account protection, active sessions, and private communication modes.
          </p>
        </div>
      </Link>
    </div>
  );
}
