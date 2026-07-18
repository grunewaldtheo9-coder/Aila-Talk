"use client";

import { useEffect, useState } from "react";
import { subscribeToUserServers } from "@/lib/firestore/servers";
import type { AilaServer } from "@/types";

export function useUserServers(serverIds: string[] | undefined) {
  const [servers, setServers] = useState<AilaServer[]>([]);
  const key = (serverIds ?? []).slice().sort().join(",");

  useEffect(() => {
    if (!serverIds) return;
    const unsub = subscribeToUserServers(serverIds, setServers);
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return servers;
}
