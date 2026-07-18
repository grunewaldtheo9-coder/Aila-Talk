"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, ShieldOff } from "lucide-react";
import { useServerContext } from "@/contexts/ServerContext";
import { ChannelHeader } from "@/components/layout/ChannelHeader";
import { MembersSidebar } from "@/components/layout/MembersSidebar";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { VoiceChannelPanel } from "@/components/voice/VoiceChannelPanel";
import { VideoMeetingRoom } from "@/components/voice/VideoMeetingRoom";
import { AilaAssistantPanel } from "@/components/ai/AilaAssistantPanel";
import { canAccessChannel, canAccessTopSecretRoom } from "@/lib/permissions";
import { useAuth } from "@/contexts/AuthContext";

export default function ChannelPage() {
  const params = useParams<{ serverId: string; channelId: string }>();
  const { user } = useAuth();
  const { currentServer, channels, members, myRoles } = useServerContext();
  const [aiOpen, setAiOpen] = useState(false);

  const channel = useMemo(
    () => channels.find((c) => c.id === params.channelId),
    [channels, params.channelId]
  );

  if (!currentServer || !channel) {
    return (
      <div className="flex flex-1 items-center justify-center text-aila-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  const isTopSecret = channel.type === "top-secret";
  const authorized = isTopSecret
    ? user && canAccessTopSecretRoom(myRoles, currentServer.topSecretMemberIds, user.uid)
    : canAccessChannel(myRoles, channel.restricted, channel.allowedRoles);

  if (!authorized) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <ShieldOff className="h-10 w-10 text-aila-topsecret" />
        <p className="font-semibold text-white">Restricted access</p>
        <p className="max-w-sm text-sm text-aila-muted">
          This channel is restricted. Ask a server administrator to grant you access.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <ChannelHeader channel={channel} onToggleAi={() => setAiOpen((v) => !v)} aiOpen={aiOpen} />
        <div className="min-h-0 flex-1">
          {channel.type === "text" && (
            <ChatWindow
              mode="server"
              serverId={currentServer.id}
              streamChannelId={channel.streamChannelId ?? channel.id}
              channelName={channel.name}
              memberIds={members.map((m) => m.uid)}
            />
          )}
          {channel.type === "voice" && (
            <VoiceChannelPanel
              room={channel.livekitRoomName ?? channel.id}
              channelName={channel.name}
              serverId={currentServer.id}
            />
          )}
          {(channel.type === "video" || isTopSecret) && (
            <VideoMeetingRoom
              room={channel.livekitRoomName ?? channel.id}
              title={channel.name}
              serverId={currentServer.id}
              topSecret={isTopSecret}
            />
          )}
        </div>
      </div>
      {aiOpen && <AilaAssistantPanel context="server" onClose={() => setAiOpen(false)} />}
      {!aiOpen && channel.type === "text" && <MembersSidebar />}
    </div>
  );
}
