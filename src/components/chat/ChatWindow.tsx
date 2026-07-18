"use client";

import { useEffect, useState } from "react";
import type { Channel as StreamChannel } from "stream-chat";
import {
  Channel,
  ChannelHeader,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import { Loader2 } from "lucide-react";
import "stream-chat-react/dist/css/v2/index.css";
import { useStreamChatConnection } from "@/hooks/useStreamChatConnection";
import { getOrCreateDMChannel, getOrCreateServerChannel } from "@/lib/stream/client";

interface ServerChatWindowProps {
  mode: "server";
  serverId: string;
  streamChannelId: string;
  channelName: string;
  memberIds: string[];
}

interface DMChatWindowProps {
  mode: "dm";
  memberIds: string[];
}

type ChatWindowProps = ServerChatWindowProps | DMChatWindowProps;

export function ChatWindow(props: ChatWindowProps) {
  const { client, error } = useStreamChatConnection();
  const [channel, setChannel] = useState<StreamChannel | null>(null);
  const [loadingChannel, setLoadingChannel] = useState(true);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    setLoadingChannel(true);

    const promise =
      props.mode === "server"
        ? getOrCreateServerChannel(props.serverId, props.streamChannelId, props.channelName, props.memberIds)
        : getOrCreateDMChannel(props.memberIds);

    promise
      .then((ch) => {
        if (!cancelled) setChannel(ch);
      })
      .finally(() => {
        if (!cancelled) setLoadingChannel(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, props.mode === "server" ? props.streamChannelId : props.memberIds.join(",")]);

  if (error) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-aila-danger">
        {error}
      </div>
    );
  }

  if (!client || loadingChannel || !channel) {
    return (
      <div className="flex h-full items-center justify-center gap-2 text-aila-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Loading conversation…</span>
      </div>
    );
  }

  return (
    <div className="aila-chat-theme h-full">
      <Chat client={client} theme="str-chat__theme-dark">
        <Channel channel={channel}>
          <Window>
            <ChannelHeader />
            <MessageList />
            <MessageInput focus />
          </Window>
          <Thread />
        </Channel>
      </Chat>
    </div>
  );
}
