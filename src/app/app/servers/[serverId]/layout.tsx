"use client";

import { ChannelSidebar } from "@/components/layout/ChannelSidebar";
import { MemberList } from "@/components/layout/MemberList";
import { useServerData } from "@/hooks/useServerData";

export default function ServerLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { serverId: string };
}) {
  const { roles, members } = useServerData(params.serverId);

  return (
    <div className="flex min-w-0 flex-1">
      <ChannelSidebar serverId={params.serverId} />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      <MemberList members={members} roles={roles} />
    </div>
  );
}
