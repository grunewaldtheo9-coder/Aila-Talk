"use client";

import { useEffect, useState } from "react";
import {
  LiveKitRoom,
  useParticipants,
  useLocalParticipant,
  RoomAudioRenderer,
  ControlBar,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { Loader2, Radio, ShieldAlert } from "lucide-react";
import { fetchLiveKitToken } from "@/lib/livekit/client";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/contexts/AuthContext";

interface VoiceChannelPanelProps {
  room: string;
  channelName: string;
  serverId?: string;
  topSecret?: boolean;
}

function ParticipantGrid() {
  const participants = useParticipants();
  return (
    <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-3 md:grid-cols-4">
      {participants.map((participant) => (
        <div
          key={participant.identity}
          className="flex flex-col items-center gap-2 rounded-xl border border-aila-border bg-aila-surface2 p-4"
        >
          <div
            className={
              participant.isSpeaking
                ? "rounded-full ring-4 ring-aila-success animate-pulse-ring"
                : "rounded-full"
            }
          >
            <Avatar name={participant.name || participant.identity} size={64} />
          </div>
          <span className="text-sm font-medium text-aila-text">
            {participant.name || participant.identity}
          </span>
        </div>
      ))}
    </div>
  );
}

function VoiceChannelInner({ channelName, topSecret }: { channelName: string; topSecret?: boolean }) {
  const { localParticipant } = useLocalParticipant();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-aila-border px-6 py-4">
        <div className="flex items-center gap-2">
          {topSecret ? (
            <ShieldAlert className="h-5 w-5 text-aila-topsecret" />
          ) : (
            <Radio className="h-5 w-5 text-aila-success" />
          )}
          <span className="font-semibold text-white">{channelName}</span>
        </div>
        <span className="text-xs text-aila-muted">
          Connected as {localParticipant.name || localParticipant.identity}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto">
        <ParticipantGrid />
      </div>
      <RoomAudioRenderer />
      <div className="border-t border-aila-border p-4">
        <ControlBar controls={{ camera: false, screenShare: false, chat: false }} />
      </div>
    </div>
  );
}

export function VoiceChannelPanel({ room, channelName, serverId, topSecret }: VoiceChannelPanelProps) {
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
        <span className="text-sm">Connecting to voice channel…</span>
      </div>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={url}
      token={token}
      connect
      audio
      video={false}
      className="h-full"
      data-lk-theme="default"
    >
      <VoiceChannelInner channelName={channelName} topSecret={topSecret} />
    </LiveKitRoom>
  );
}
