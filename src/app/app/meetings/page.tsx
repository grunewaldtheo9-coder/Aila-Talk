"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Plus, ShieldAlert, Video } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { watchUserMeetings } from "@/lib/firebase/firestore";
import { Button } from "@/components/ui/Button";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ScheduleMeetingModal } from "@/components/meetings/ScheduleMeetingModal";
import type { Meeting } from "@/types";

export default function MeetingsPage() {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    return watchUserMeetings(user.uid, setMeetings);
  }, [user]);

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex h-14 items-center justify-between border-b border-aila-border px-6">
        <h1 className="font-semibold text-white">Meetings</h1>
        <div className="flex items-center gap-2">
          <Button onClick={() => setScheduleOpen(true)}>
            <Plus className="h-4 w-4" /> Start a meeting
          </Button>
          <NotificationBell />
        </div>
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto p-6">
        {meetings.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center text-aila-muted">
            <Video className="h-12 w-12" />
            <p className="max-w-xs text-sm">
              No meetings yet. Start a company meeting, community event, or a Top Secret session.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {meetings.map((meeting) => (
              <Link
                key={meeting.id}
                href={`/app/meetings/${meeting.id}`}
                className="rounded-xl border border-aila-border bg-aila-surface p-4 hover:border-aila-primary"
              >
                <div className="mb-2 flex items-center gap-2">
                  {meeting.kind === "top-secret" ? (
                    <ShieldAlert className="h-4 w-4 text-aila-topsecret" />
                  ) : (
                    <Video className="h-4 w-4 text-aila-primary" />
                  )}
                  <span className="font-semibold text-white">{meeting.title}</span>
                </div>
                <p className="text-xs uppercase tracking-wide text-aila-muted">{meeting.kind}</p>
                <p className="mt-2 text-xs text-aila-muted">
                  {meeting.endedAt ? "Ended" : "Live"} · {format(meeting.createdAt, "MMM d, HH:mm")}
                </p>
                {meeting.aiSummary && (
                  <p className="mt-2 line-clamp-2 text-xs text-aila-muted">{meeting.aiSummary}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      {scheduleOpen && <ScheduleMeetingModal onClose={() => setScheduleOpen(false)} />}
    </div>
  );
}
