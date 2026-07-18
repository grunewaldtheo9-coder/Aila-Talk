"use client";

import { StreamChat, type Channel } from "stream-chat";
import { authFetch } from "@/lib/api/authFetch";

let clientInstance: StreamChat | null = null;
let connectedUserId: string | null = null;

interface TokenResponse {
  token: string;
  apiKey: string;
  userId: string;
}

/** Connects (or reuses) the singleton Stream Chat client for the current user. */
export async function connectStreamUser(
  uid: string,
  displayName: string,
  avatarUrl?: string | null
): Promise<StreamChat> {
  if (clientInstance && connectedUserId === uid) return clientInstance;

  const res = await authFetch("/api/stream/token", { method: "POST" });
  if (!res.ok) throw new Error("Failed to obtain Stream Chat token.");
  const { token, apiKey }: TokenResponse = await res.json();

  const client = StreamChat.getInstance(apiKey);
  await client.connectUser({ id: uid, name: displayName, image: avatarUrl ?? undefined }, token);

  clientInstance = client;
  connectedUserId = uid;
  return client;
}

export async function disconnectStreamUser() {
  if (clientInstance) {
    await clientInstance.disconnectUser();
    clientInstance = null;
    connectedUserId = null;
  }
}

export function getStreamClient(): StreamChat | null {
  return clientInstance;
}

/** Gets (or lazily creates) the Stream channel backing a server text channel. */
export async function getOrCreateServerChannel(
  serverId: string,
  streamChannelId: string,
  channelName: string,
  memberIds: string[]
): Promise<Channel> {
  if (!clientInstance) throw new Error("Stream client not connected.");
  const channel = clientInstance.channel("team", streamChannelId, {
    name: channelName,
    members: memberIds,
    server_id: serverId,
  } as Record<string, unknown>);
  await channel.watch();
  return channel;
}

/** Gets (or lazily creates) a direct or group message channel between the given members. */
export async function getOrCreateDMChannel(memberIds: string[]): Promise<Channel> {
  if (!clientInstance) throw new Error("Stream client not connected.");
  const channel = clientInstance.channel("messaging", {
    members: memberIds,
  });
  await channel.watch();
  return channel;
}
