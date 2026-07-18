"use client";

import { useEffect, useState } from "react";
import {
  subscribeToCategories,
  subscribeToChannels,
  subscribeToMembers,
  subscribeToRoles,
  subscribeToServer,
} from "@/lib/firestore/servers";
import type { AilaCategory, AilaChannel, AilaServer, Role, ServerMember } from "@/types";

export function useServerData(serverId: string | undefined) {
  const [server, setServer] = useState<AilaServer | null>(null);
  const [categories, setCategories] = useState<AilaCategory[]>([]);
  const [channels, setChannels] = useState<AilaChannel[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [members, setMembers] = useState<ServerMember[]>([]);

  useEffect(() => {
    if (!serverId) return;
    const unsubs = [
      subscribeToServer(serverId, setServer),
      subscribeToCategories(serverId, setCategories),
      subscribeToChannels(serverId, setChannels),
      subscribeToRoles(serverId, setRoles),
      subscribeToMembers(serverId, setMembers),
    ];
    return () => unsubs.forEach((u) => u());
  }, [serverId]);

  return { server, categories, channels, roles, members };
}
