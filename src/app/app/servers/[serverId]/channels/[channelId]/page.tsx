"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Hash, Lock, Sparkles } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { ChatChannelView } from "@/components/chat/ChatChannelView";
import { subscribeToChannel } from "@/lib/firestore/servers";
import { useServerData } from "@/hooks/useServerData";
import type { AilaChannel } from "@/types";

export default function TextChannelPage({
  params,
}: {
  params: { serverId: string; channelId: string };
}) {
  const [channel, setChannel] = useState<AilaChannel | null>(null);
  const { server } = useServerData(params.serverId);

  useEffect(() => {
    return subscribeToChannel(params.serverId, params.channelId, setChannel);
  }, [params.serverId, params.channelId]);

  if (!channel || !server) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-aila-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar
        icon={channel.isTopSecret ? <Lock size={18} /> : <Hash size={18} />}
        title={channel.name}
        subtitle={channel.topic}
        right={
          <Link
            href={`/app/ai?scope=server&scopeId=${channel.streamChannelId}`}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-aila-primary transition hover:bg-aila-primary/10"
          >
            <Sparkles size={14} /> Ask Aila AI
          </Link>
        }
      />
      <ChatChannelView
        streamChannelId={channel.streamChannelId ?? channel.id}
        name={channel.name}
        memberUids={server.memberIds}
      />
    </div>
  );
}
