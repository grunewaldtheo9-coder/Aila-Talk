import type { StreamChat } from "stream-chat";

export async function getOrCreateServerChannel(
  client: StreamChat,
  channelId: string,
  name: string,
  memberUids: string[]
) {
  const channel = client.channel("team", channelId, { name, members: memberUids });
  await channel.watch();
  return channel;
}

export async function getOrCreateDmChannel(client: StreamChat, myUid: string, otherUid: string) {
  const channel = client.channel("messaging", {
    members: [myUid, otherUid],
  });
  await channel.watch();
  return channel;
}

export async function getOrCreateGroupDmChannel(client: StreamChat, memberUids: string[], name?: string) {
  const channel = client.channel("messaging", { members: memberUids, name });
  await channel.watch();
  return channel;
}
