"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Video } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { LiveKitRoomView } from "@/components/voice/LiveKitRoomView";
import { MeetingNotesPanel } from "@/components/video/MeetingNotesPanel";
import { subscribeToMeeting, joinMeeting, endMeeting } from "@/lib/firestore/meetings";
import { useAuth } from "@/lib/auth/AuthContext";
import type { Meeting } from "@/types";

export default function MeetingPage({ params }: { params: { roomId: string } }) {
  const { profile } = useAuth();
  const router = useRouter();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    return subscribeToMeeting(params.roomId, setMeeting);
  }, [params.roomId]);

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    joinMeeting(params.roomId, profile.uid).then(() => {
      if (!cancelled) setJoined(true);
    });
    return () => {
      cancelled = true;
    };
  }, [params.roomId, profile]);

  if (!meeting || !joined) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-aila-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar icon={<Video size={18} />} title={meeting.title} subtitle="Video meeting" />
      <div className="flex min-h-0 flex-1">
        <LiveKitRoomView
          target={{ meetingId: meeting.id }}
          video
          onLeave={async () => {
            await endMeeting(meeting.id);
            router.push("/app");
          }}
        />
        <MeetingNotesPanel meeting={meeting} />
      </div>
    </div>
  );
}
