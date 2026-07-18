"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, MessageSquare, UserPlus, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useMemberProfiles } from "@/hooks/useMemberProfiles";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import {
  findUserByUsernameOrEmail,
  respondToFriendRequest,
  sendFriendRequest,
  watchFriendRelationships,
} from "@/lib/firebase/firestore";
import type { FriendRelationship } from "@/types";

export function FriendsPanel() {
  const { user } = useAuth();
  const [relationships, setRelationships] = useState<FriendRelationship[]>([]);
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    return watchFriendRelationships(user.uid, setRelationships);
  }, [user]);

  const otherUids = relationships.map((r) => (r.requesterId === user?.uid ? r.addresseeId : r.requesterId));
  const profiles = useMemberProfiles(otherUids);

  const accepted = relationships.filter((r) => r.status === "accepted");
  const incoming = relationships.filter((r) => r.status === "pending" && r.addresseeId === user?.uid);
  const outgoing = relationships.filter((r) => r.status === "pending" && r.requesterId === user?.uid);

  async function handleAddFriend(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !query.trim()) return;
    setFeedback(null);
    const target = await findUserByUsernameOrEmail(query.trim());
    if (!target) {
      setFeedback("No user found with that username or email.");
      return;
    }
    if (target.uid === user.uid) {
      setFeedback("You can't add yourself.");
      return;
    }
    await sendFriendRequest(user.uid, target.uid);
    setFeedback(`Friend request sent to ${target.displayName}.`);
    setQuery("");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-aila-border bg-aila-surface p-5">
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-aila-muted">Add a friend</h3>
        <form onSubmit={handleAddFriend} className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter a username or email"
            className="flex-1"
          />
          <Button type="submit">
            <UserPlus className="h-4 w-4" /> Send
          </Button>
        </form>
        {feedback && <p className="mt-2 text-sm text-aila-muted">{feedback}</p>}
      </div>

      {incoming.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-aila-muted">
            Pending requests — {incoming.length}
          </h3>
          <div className="space-y-2">
            {incoming.map((relationship) => {
              const profile = profiles[relationship.requesterId];
              return (
                <div
                  key={relationship.id}
                  className="flex items-center justify-between rounded-lg border border-aila-border bg-aila-surface px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={profile?.displayName ?? "?"} src={profile?.avatarUrl} size={36} />
                    <span className="text-sm font-medium text-aila-text">{profile?.displayName}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => respondToFriendRequest(relationship.id, "accepted")}
                      className="rounded-full bg-aila-success/15 p-2 text-aila-success hover:bg-aila-success/25"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => respondToFriendRequest(relationship.id, "blocked")}
                      className="rounded-full bg-aila-danger/15 p-2 text-aila-danger hover:bg-aila-danger/25"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-aila-muted">
          Friends — {accepted.length}
        </h3>
        {accepted.length === 0 ? (
          <p className="text-sm text-aila-muted">No friends yet. Send a request above to get started.</p>
        ) : (
          <div className="space-y-2">
            {accepted.map((relationship) => {
              const otherUid =
                relationship.requesterId === user?.uid ? relationship.addresseeId : relationship.requesterId;
              const profile = profiles[otherUid];
              return (
                <Link
                  key={relationship.id}
                  href={`/app/dm/${otherUid}`}
                  className="flex items-center justify-between rounded-lg border border-aila-border bg-aila-surface px-4 py-3 hover:bg-aila-surface2"
                >
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={profile?.displayName ?? "?"}
                      src={profile?.avatarUrl}
                      status={profile?.status}
                      size={36}
                    />
                    <span className="text-sm font-medium text-aila-text">{profile?.displayName}</span>
                  </div>
                  <MessageSquare className="h-4 w-4 text-aila-muted" />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {outgoing.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-aila-muted">Sent requests</h3>
          <div className="space-y-2">
            {outgoing.map((relationship) => {
              const profile = profiles[relationship.addresseeId];
              return (
                <div
                  key={relationship.id}
                  className="flex items-center gap-3 rounded-lg border border-aila-border bg-aila-surface px-4 py-3 opacity-70"
                >
                  <Avatar name={profile?.displayName ?? "?"} src={profile?.avatarUrl} size={36} />
                  <span className="text-sm text-aila-text">{profile?.displayName}</span>
                  <span className="ml-auto text-xs text-aila-muted">Pending</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
