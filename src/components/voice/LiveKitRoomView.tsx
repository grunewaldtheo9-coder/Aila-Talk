"use client";

import {
  ControlBar,
  GridLayout,
  ParticipantTile,
  RoomAudioRenderer,
  useTracks,
} from "@livekit/components-react";
import { LiveKitRoom } from "@livekit/components-react";
import { Track } from "livekit-client";
import { useLiveKitToken, type LiveKitTarget } from "@/hooks/useLiveKitToken";
import { Lock } from "lucide-react";

function RoomGrid() {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  return (
    <GridLayout tracks={tracks} className="min-h-0 flex-1">
      <ParticipantTile />
    </GridLayout>
  );
}

export function LiveKitRoomView({
  target,
  onLeave,
  video = false,
}: {
  target: LiveKitTarget;
  onLeave?: () => void;
  video?: boolean;
}) {
  const { token, url, error, loading } = useLiveKitToken(target);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-aila-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !token || !url) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
        <Lock className="text-aila-warning" size={28} />
        <p className="text-sm text-aila-muted">{error ?? "Unable to join this room."}</p>
      </div>
    );
  }

  return (
    <LiveKitRoom
      token={token}
      serverUrl={url}
      connect
      audio
      video={video}
      data-lk-theme="default"
      className="flex min-h-0 flex-1 flex-col bg-aila-bg"
      onDisconnected={onLeave}
    >
      <RoomGrid />
      <RoomAudioRenderer />
      <ControlBar controls={{ camera: true, microphone: true, screenShare: true, leave: true, chat: false }} />
    </LiveKitRoom>
  );
}
