"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import clsx from "clsx";
import { useAuth } from "@/contexts/AuthContext";
import { useMemberProfiles } from "@/hooks/useMemberProfiles";
import { Avatar } from "@/components/ui/Avatar";
import { UserPanel } from "@/components/layout/UserPanel";
import { watchFriendRelationships } from "@/lib/firebase/firestore";
import type { FriendRelationship } from "@/types";

export function DMSidebar() {
  const { user } = useAuth();
  const params = useParams<{ conversationId?: string }>();
  const [relationships, setRelationships] = useState<FriendRelationship[]>([]);

  useEffect(() => {
    if (!user) return;
    return watchFriendRelationships(user.uid, setRelationships);
  }, [user]);

  const friends = relationships.filter((r) => r.status === "accepted");
  const otherUids = friends.map((r) => (r.requesterId === user?.uid ? r.addresseeId : r.requesterId));
  const profiles = useMemberProfiles(otherUids);

  return (
    <div className="flex h-full w-60 flex-col bg-aila-surface">
      <div className="border-b border-aila-border px-4 py-3.5">
        <h1 className="font-bold text-white">Direct Messages</h1>
      </div>
      <div className="scrollbar-thin flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
        {friends.length === 0 && (
          <p className="px-2 text-xs text-aila-muted">
            Add friends from the Home tab to start a conversation.
          </p>
        )}
        {friends.map((relationship) => {
          const otherUid =
            relationship.requesterId === user?.uid ? relationship.addresseeId : relationship.requesterId;
          const profile = profiles[otherUid];
          const active = params?.conversationId === otherUid;
          return (
            <Link
              key={relationship.id}
              href={`/app/dm/${otherUid}`}
              className={clsx(
                "flex items-center gap-2.5 rounded-md px-2 py-2 text-sm transition",
                active ? "bg-aila-surface3 text-white" : "text-aila-muted hover:bg-aila-surface2 hover:text-aila-text"
              )}
            >
              <Avatar
                name={profile?.displayName ?? otherUid}
                src={profile?.avatarUrl}
                status={profile?.status}
                size={28}
              />
              <span className="truncate">{profile?.displayName ?? "Unknown user"}</span>
            </Link>
          );
        })}
      </div>
      <UserPanel />
    </div>
  );
}
