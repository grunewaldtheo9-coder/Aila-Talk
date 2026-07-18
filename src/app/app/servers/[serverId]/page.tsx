"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useServerData } from "@/hooks/useServerData";

export default function ServerIndexPage({ params }: { params: { serverId: string } }) {
  const router = useRouter();
  const { channels } = useServerData(params.serverId);

  useEffect(() => {
    if (channels.length === 0) return;
    const firstText = channels.filter((c) => c.type === "text").sort((a, b) => a.position - b.position)[0];
    if (firstText) {
      router.replace(`/app/servers/${params.serverId}/channels/${firstText.id}`);
    }
  }, [channels, params.serverId, router]);

  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-aila-primary border-t-transparent" />
    </div>
  );
}
