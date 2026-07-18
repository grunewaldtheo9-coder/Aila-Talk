"use client";

import "stream-chat-react/dist/css/v2/index.css";
import {
  Chat,
  Channel as StreamChannelComponent,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import { useEffect, useState } from "react";
import type { Channel as StreamChannelType } from "stream-chat";
import { useStreamChat } from "@/hooks/useStreamChat";
import { getOrCreateServerChannel } from "@/lib/stream/channels";

export function ChatChannelView({
  streamChannelId,
  name,
  memberUids,
}: {
  streamChannelId: string;
  name: string;
  memberUids: string[];
}) {
  const { client, error } = useStreamChat();
  const [channel, setChannel] = useState<StreamChannelType | null>(null);
  const [channelError, setChannelError] = useState<string | null>(null);
  const memberKey = memberUids.slice().sort().join(",");

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    setChannel(null);
    getOrCreateServerChannel(client, streamChannelId, name, memberUids)
      .then((ch) => {
        if (!cancelled) setChannel(ch);
      })
      .catch((err) => {
        if (!cancelled) setChannelError((err as Error).message);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, streamChannelId, memberKey]);

  if (error || channelError) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-aila-muted">
        {error ?? channelError}
      </div>
    );
  }

  if (!client || !channel) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-aila-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="str-chat__theme-dark flex min-h-0 flex-1">
      <Chat client={client} theme="str-chat__theme-dark">
        <StreamChannelComponent channel={channel}>
          <Window>
            <MessageList />
            <MessageInput focus />
          </Window>
          <Thread />
        </StreamChannelComponent>
      </Chat>
    </div>
  );
}
