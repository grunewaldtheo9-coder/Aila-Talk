"use client";

import { useEffect, useState } from "react";
import {
  GridLayout,
  LiveKitRoom,
  ParticipantTile,
  RoomAudioRenderer,
  ControlBar,
  useTracks,
  FocusLayout,
  FocusLayoutContainer,
  CarouselLayout,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { Track } from "livekit-client";
import { Loader2, ShieldAlert, Video } from "lucide-react";
import { fetchLiveKitToken } from "@/lib/livekit/client";
import { useAuth } from "@/contexts/AuthContext";

interface VideoMeetingRoomProps {
  room: string;
  title: string;
  serverId?: string;
  topSecret?: boolean;
  onLeave?: () => void;
}

function MeetingLayout({ title, topSecret }: { title: string; topSecret?: boolean }) {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  const screenShareTrack = tracks.find((t) => t.source === Track.Source.ScreenShare);
  const cameraTracks = tracks.filter((t) => t.source === Track.Source.Camera);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-aila-border px-6 py-4">
        <div className="flex items-center gap-2">
          {topSecret ? (
            <ShieldAlert className="h-5 w-5 text-aila-topsecret" />
          ) : (
            <Video className="h-5 w-5 text-aila-primary" />
          )}
          <span className="font-semibold text-white">{title}</span>
        </div>
        {topSecret && (
          <span className="rounded-full bg-aila-topsecret/15 px-3 py-1 text-xs font-semibold text-aila-topsecret">
            TOP SECRET · Restricted meeting
          </span>
        )}
      </div>

      <div className="flex-1 overflow-hidden bg-black/20 p-3">
        {screenShareTrack ? (
          <FocusLayoutContainer className="h-full">
            <FocusLayout trackRef={screenShareTrack} />
            <CarouselLayout tracks={cameraTracks}>
              <ParticipantTile />
            </CarouselLayout>
          </FocusLayoutContainer>
        ) : (
          <GridLayout tracks={cameraTracks} className="h-full">
            <ParticipantTile />
          </GridLayout>
        )}
      </div>

      <RoomAudioRenderer />
      <div className="border-t border-aila-border p-4">
        <ControlBar controls={{ camera: true, microphone: true, screenShare: true, chat: false }} />
      </div>
    </div>
  );
}

export function VideoMeetingRoom({ room, title, serverId, topSecret, onLeave }: VideoMeetingRoomProps) {
  const { user } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchLiveKitToken(room, { serverId, topSecret })
      .then(({ token, url }) => {
        if (!cancelled) {
          setToken(token);
          setUrl(url);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [room, serverId, topSecret, user]);

  if (error) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-aila-danger">{error}</div>
    );
  }

  if (!token || !url) {
    return (
      <div className="flex h-full items-center justify-center gap-2 text-aila-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Joining meeting…</span>
      </div>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={url}
      token={token}
      connect
      video
      audio
      className="h-full"
      data-lk-theme="default"
      onDisconnected={onLeave}
    >
      <MeetingLayout title={title} topSecret={topSecret} />
    </LiveKitRoom>
  );
}
