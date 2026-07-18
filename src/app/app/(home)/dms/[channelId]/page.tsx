"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Video } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { DmChannelView } from "@/components/chat/DmChannelView";
import { useUsersProfiles } from "@/hooks/useUsersProfiles";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/lib/auth/AuthContext";
import { createMeeting } from "@/lib/firestore/meetings";
import { useRouter } from "next/navigation";

export default function DmPage({ params }: { params: { channelId: string } }) {
  const { profile } = useAuth();
  const router = useRouter();
  const profiles = useUsersProfiles([params.channelId]);
  const other = profiles[params.channelId];
  const [starting, setStarting] = useState(false);

  async function startVideoCall() {
    if (!profile) return;
    setStarting(true);
    try {
      const meeting = await createMeeting(profile.uid, `Call with ${other?.displayName ?? "friend"}`, "meeting");
      router.push(`/app/meetings/${meeting.id}`);
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar
        icon={
          other ? (
            <Avatar src={other.avatarUrl} alt={other.displayName} size={22} status={other.status} />
          ) : (
            <span />
          )
        }
        title={other?.displayName ?? "Direct Message"}
        right={
          <>
            <button
              onClick={startVideoCall}
              disabled={starting}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-aila-muted transition hover:bg-aila-hover hover:text-aila-text disabled:opacity-50"
            >
              <Video size={14} /> Video call
            </button>
            <Link
              href={`/app/ai?scope=dm&scopeId=${params.channelId}`}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-aila-primary transition hover:bg-aila-primary/10"
            >
              <Sparkles size={14} /> Ask Aila AI
            </Link>
          </>
        }
      />
      <DmChannelView otherUid={params.channelId} />
    </div>
  );
}
