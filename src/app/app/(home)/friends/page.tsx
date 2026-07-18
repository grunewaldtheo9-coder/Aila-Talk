"use client";

import { useEffect, useState } from "react";
import { Check, Users, X } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { useAuth } from "@/lib/auth/AuthContext";
import { subscribeToIncomingRequests, respondToFriendRequest } from "@/lib/firestore/friends";
import { useUsersProfiles } from "@/hooks/useUsersProfiles";
import { Avatar } from "@/components/ui/Avatar";
import type { FriendRequest } from "@/types";

export default function FriendsPage() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const senderProfiles = useUsersProfiles(requests.map((r) => r.fromUid));
  const friendProfiles = useUsersProfiles(profile?.friendIds ?? []);

  useEffect(() => {
    if (!profile) return;
    return subscribeToIncomingRequests(profile.uid, setRequests);
  }, [profile]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar icon={<Users size={18} />} title="Friends" />
      <div className="flex-1 overflow-y-auto p-6">
        {requests.length > 0 && (
          <div className="mb-8">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-aila-muted">
              Pending — {requests.length}
            </h2>
            <div className="space-y-2">
              {requests.map((req) => {
                const sender = senderProfiles[req.fromUid];
                return (
                  <div
                    key={req.id}
                    className="flex items-center justify-between rounded-lg border border-aila-border bg-aila-panel px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={sender?.avatarUrl ?? ""} alt={sender?.displayName ?? "User"} size={36} />
                      <div>
                        <p className="text-sm font-medium">{sender?.displayName ?? "Unknown user"}</p>
                        <p className="text-xs text-aila-muted">@{sender?.username}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => respondToFriendRequest(req, true)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-aila-online/15 text-aila-online transition hover:bg-aila-online/25"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={() => respondToFriendRequest(req, false)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-aila-danger/15 text-aila-danger transition hover:bg-aila-danger/25"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-aila-muted">
          All friends — {Object.keys(friendProfiles).length}
        </h2>
        <div className="space-y-2">
          {Object.values(friendProfiles).map((friend) => (
            <div key={friend.uid} className="flex items-center gap-3 rounded-lg border border-aila-border bg-aila-panel px-4 py-3">
              <Avatar src={friend.avatarUrl} alt={friend.displayName} size={36} status={friend.status} />
              <div>
                <p className="text-sm font-medium">{friend.displayName}</p>
                <p className="text-xs text-aila-muted">@{friend.username}</p>
              </div>
            </div>
          ))}
          {Object.keys(friendProfiles).length === 0 && (
            <p className="text-sm text-aila-muted">No friends yet. Send a request to get started.</p>
          )}
        </div>
      </div>
    </div>
  );
}
