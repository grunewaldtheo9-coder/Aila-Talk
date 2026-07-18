"use client";

import { StreamChat } from "stream-chat";

let client: StreamChat | null = null;

export function getStreamClient() {
  if (!client) {
    const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
    if (!apiKey) throw new Error("NEXT_PUBLIC_STREAM_API_KEY is not configured.");
    client = StreamChat.getInstance(apiKey);
  }
  return client;
}
