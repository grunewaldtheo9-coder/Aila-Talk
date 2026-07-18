"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useServerContext } from "@/contexts/ServerContext";
import { ChannelSidebar } from "@/components/layout/ChannelSidebar";

export default function ServerLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ serverId: string }>();
  const { setCurrentServerId } = useServerContext();

  useEffect(() => {
    setCurrentServerId(params.serverId);
    return () => setCurrentServerId(null);
  }, [params.serverId, setCurrentServerId]);

  return (
    <div className="flex min-w-0 flex-1">
      <ChannelSidebar />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
