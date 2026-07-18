"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  watchCategories,
  watchChannels,
  watchMembers,
  watchUserServers,
} from "@/lib/firebase/firestore";
import { highestRole } from "@/lib/permissions";
import type { AilaServer, RoleName, ServerCategory, ServerChannel, ServerMember } from "@/types";

interface ServerContextValue {
  servers: AilaServer[];
  currentServer: AilaServer | null;
  categories: ServerCategory[];
  channels: ServerChannel[];
  members: ServerMember[];
  myRoles: RoleName[];
  myHighestRole: RoleName;
  setCurrentServerId: (serverId: string | null) => void;
}

const ServerContext = createContext<ServerContextValue>({
  servers: [],
  currentServer: null,
  categories: [],
  channels: [],
  members: [],
  myRoles: ["guest"],
  myHighestRole: "guest",
  setCurrentServerId: () => undefined,
});

export function ServerProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [servers, setServers] = useState<AilaServer[]>([]);
  const [currentServerId, setCurrentServerId] = useState<string | null>(null);
  const [categories, setCategories] = useState<ServerCategory[]>([]);
  const [channels, setChannels] = useState<ServerChannel[]>([]);
  const [members, setMembers] = useState<ServerMember[]>([]);

  useEffect(() => {
    if (!user) {
      setServers([]);
      return;
    }
    return watchUserServers(user.uid, setServers);
  }, [user]);

  useEffect(() => {
    if (!currentServerId) {
      setCategories([]);
      setChannels([]);
      setMembers([]);
      return;
    }
    const unsubCategories = watchCategories(currentServerId, setCategories);
    const unsubChannels = watchChannels(currentServerId, setChannels);
    const unsubMembers = watchMembers(currentServerId, setMembers);
    return () => {
      unsubCategories();
      unsubChannels();
      unsubMembers();
    };
  }, [currentServerId]);

  const currentServer = useMemo(
    () => servers.find((s) => s.id === currentServerId) ?? null,
    [servers, currentServerId]
  );

  const myRoles = useMemo<RoleName[]>(() => {
    if (!user) return ["guest"];
    const membership = members.find((m) => m.uid === user.uid);
    return membership?.roles?.length ? membership.roles : ["guest"];
  }, [members, user]);

  const value = useMemo<ServerContextValue>(
    () => ({
      servers,
      currentServer,
      categories,
      channels,
      members,
      myRoles,
      myHighestRole: highestRole(myRoles),
      setCurrentServerId,
    }),
    [servers, currentServer, categories, channels, members, myRoles]
  );

  return <ServerContext.Provider value={value}>{children}</ServerContext.Provider>;
}

export function useServerContext() {
  return useContext(ServerContext);
}
