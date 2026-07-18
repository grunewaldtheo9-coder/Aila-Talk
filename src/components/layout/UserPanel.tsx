"use client";

import { useState } from "react";
import Link from "next/link";
import { Settings } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar } from "@/components/ui/Avatar";
import { StatusMenu } from "@/components/layout/StatusMenu";

export function UserPanel() {
  const { profile } = useAuth();
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);

  if (!profile) return null;

  return (
    <div className="relative flex items-center gap-2 border-t border-aila-border bg-aila-surface2 px-2 py-2">
      <button
        onClick={() => setStatusMenuOpen((v) => !v)}
        className="flex flex-1 items-center gap-2 rounded-md px-1 py-1 hover:bg-aila-surface3"
      >
        <Avatar name={profile.displayName} src={profile.avatarUrl} status={profile.status} size={32} />
        <div className="min-w-0 text-left">
          <p className="truncate text-sm font-medium text-white">{profile.displayName}</p>
          <p className="truncate text-xs text-aila-muted">
            {profile.customStatus || profile.status}
          </p>
        </div>
      </button>
      <Link
        href="/app/settings/profile"
        title="Settings"
        className="rounded-md p-2 text-aila-muted hover:bg-aila-surface3 hover:text-white"
      >
        <Settings className="h-4 w-4" />
      </Link>

      {statusMenuOpen && <StatusMenu onClose={() => setStatusMenuOpen(false)} />}
    </div>
  );
}
