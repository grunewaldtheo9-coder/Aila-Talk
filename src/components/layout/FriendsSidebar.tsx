"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { UserPlus, Users } from "lucide-react";
import clsx from "clsx";
import { useAuth } from "@/lib/auth/AuthContext";
import { useUsersProfiles } from "@/hooks/useUsersProfiles";
import { Avatar } from "@/components/ui/Avatar";
import { AddFriendModal } from "@/components/friends/AddFriendModal";

export function FriendsSidebar() {
  const { profile } = useAuth();
  const pathname = usePathname();
  const friends = useUsersProfiles(profile?.friendIds ?? []);
  const [addOpen, setAddOpen] = useState(false);

  return (
    <div className="flex w-60 shrink-0 flex-col bg-aila-sidebar">
      <div className="flex h-12 shrink-0 items-center border-b border-aila-border/60 px-4">
        <span className="text-sm font-semibold">Direct Messages</span>
      </div>

      <div className="px-2 py-3">
        <Link
          href="/app/friends"
          className={clsx(
            "flex items-center gap-2.5 rounded-md px-2 py-2 text-sm font-medium transition",
            pathname === "/app/friends" ? "bg-aila-hover text-aila-text" : "text-aila-muted hover:bg-aila-hover/60"
          )}
        >
          <Users size={18} /> Friends
        </Link>
        <button
          onClick={() => setAddOpen(true)}
          className="mt-1 flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-sm font-medium text-aila-muted transition hover:bg-aila-hover/60"
        >
          <UserPlus size={18} /> Add friend
        </button>
      </div>

      <p className="px-4 pb-1 text-xs font-semibold uppercase tracking-wide text-aila-muted">
        Direct Messages
      </p>
      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {Object.values(friends).map((friend) => {
          const href = `/app/dms/${friend.uid}`;
          return (
            <Link
              key={friend.uid}
              href={href}
              className={clsx(
                "flex items-center gap-2.5 rounded-md px-2 py-2 text-sm transition",
                pathname === href ? "bg-aila-hover text-aila-text" : "text-aila-muted hover:bg-aila-hover/60"
              )}
            >
              <Avatar src={friend.avatarUrl} alt={friend.displayName} size={26} status={friend.status} />
              <span className="truncate">{friend.displayName}</span>
            </Link>
          );
        })}
        {Object.keys(friends).length === 0 && (
          <p className="px-2 py-4 text-xs text-aila-muted">No friends yet — add one to start chatting.</p>
        )}
      </div>

      <AddFriendModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}
