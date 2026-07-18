"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mic, Video } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { LiveKitRoomView } from "@/components/voice/LiveKitRoomView";
import { subscribeToChannel } from "@/lib/firestore/servers";
import type { AilaChannel } from "@/types";

export default function VoiceChannelPage({
  params,
}: {
  params: { serverId: string; channelId: string };
}) {
  const router = useRouter();
  const [channel, setChannel] = useState<AilaChannel | null>(null);

  useEffect(() => {
    return subscribeToChannel(params.serverId, params.channelId, setChannel);
  }, [params.serverId, params.channelId]);

  if (!channel) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-aila-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar
        icon={channel.isTopSecret ? <Lock size={18} /> : channel.type === "video" ? <Video size={18} /> : <Mic size={18} />}
        title={channel.name}
        subtitle={channel.isTopSecret ? "Top Secret room — restricted access" : "Voice channel"}
      />
      <LiveKitRoomView
        target={{ serverId: params.serverId, channelId: params.channelId }}
        video={channel.type === "video"}
        onLeave={() => router.push(`/app/servers/${params.serverId}`)}
      />
    </div>
  );
}
