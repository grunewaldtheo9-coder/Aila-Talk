"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useServerContext } from "@/contexts/ServerContext";

export default function ServerIndexPage() {
  const params = useParams<{ serverId: string }>();
  const router = useRouter();
  const { channels } = useServerContext();

  useEffect(() => {
    if (channels.length > 0) {
      const firstTextChannel = [...channels].sort((a, b) => a.position - b.position)[0];
      router.replace(`/app/servers/${params.serverId}/channels/${firstTextChannel.id}`);
    }
  }, [channels, params.serverId, router]);

  return (
    <div className="flex flex-1 items-center justify-center text-aila-muted">
      <Loader2 className="h-5 w-5 animate-spin" />
    </div>
  );
}
