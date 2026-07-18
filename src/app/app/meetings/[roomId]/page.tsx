"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { VideoMeetingRoom } from "@/components/voice/VideoMeetingRoom";
import { MeetingSummaryModal } from "@/components/meetings/MeetingSummaryModal";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { Meeting } from "@/types";

export default function MeetingRoomPage() {
  const params = useParams<{ roomId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    return onSnapshot(doc(db, "meetings", params.roomId), (snap) => {
      setMeeting(snap.exists() ? ({ id: snap.id, ...snap.data() } as Meeting) : null);
    });
  }, [params.roomId]);

  if (!user || !meeting) {
    return (
      <div className="flex flex-1 items-center justify-center text-aila-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  const isHost = meeting.hostId === user.uid;

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="relative flex-1">
        <VideoMeetingRoom
          room={meeting.livekitRoomName}
          title={meeting.title}
          topSecret={meeting.kind === "top-secret"}
          onLeave={() => (isHost ? setSummaryOpen(true) : router.push("/app/meetings"))}
        />
        {isHost && (
          <button
            onClick={() => setSummaryOpen(true)}
            className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-aila-primary/90 px-3 py-1.5 text-xs font-semibold text-white shadow-glow hover:bg-aila-primaryHover"
          >
            <Sparkles className="h-3.5 w-3.5" /> Aila AI summary
          </button>
        )}
      </div>

      {summaryOpen && (
        <MeetingSummaryModal
          meeting={meeting}
          onClose={() => {
            setSummaryOpen(false);
            if (!isHost) router.push("/app/meetings");
          }}
        />
      )}
    </div>
  );
}
