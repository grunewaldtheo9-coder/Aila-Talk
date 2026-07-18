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
import { getOrCreateDmChannel } from "@/lib/stream/channels";
import { useAuth } from "@/lib/auth/AuthContext";

export function DmChannelView({ otherUid }: { otherUid: string }) {
  const { profile } = useAuth();
  const { client, error } = useStreamChat();
  const [channel, setChannel] = useState<StreamChannelType | null>(null);
  const [channelError, setChannelError] = useState<string | null>(null);

  useEffect(() => {
    if (!client || !profile) return;
    let cancelled = false;
    setChannel(null);
    getOrCreateDmChannel(client, profile.uid, otherUid)
      .then((ch) => {
        if (!cancelled) setChannel(ch);
      })
      .catch((err) => {
        if (!cancelled) setChannelError((err as Error).message);
      });
    return () => {
      cancelled = true;
    };
  }, [client, profile, otherUid]);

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
