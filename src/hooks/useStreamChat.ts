"use client";

import { useEffect, useState } from "react";
import type { StreamChat } from "stream-chat";
import { getStreamClient } from "@/lib/stream/client";
import { useAuth } from "@/lib/auth/AuthContext";

export function useStreamChat() {
  const { firebaseUser, profile } = useAuth();
  const [client, setClient] = useState<StreamChat | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!firebaseUser || !profile) return;

    async function connect() {
      try {
        const idToken = await firebaseUser!.getIdToken();
        const res = await fetch("/api/stream/token", {
          method: "POST",
          headers: { Authorization: `Bearer ${idToken}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to connect to chat.");

        const chatClient = getStreamClient();
        if (chatClient.userID) {
          if (!cancelled) setClient(chatClient);
          return;
        }
        await chatClient.connectUser(
          {
            id: data.userId,
            name: profile!.displayName,
            image: profile!.avatarUrl,
          },
          data.token
        );
        if (!cancelled) setClient(chatClient);
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      }
    }

    connect();
    return () => {
      cancelled = true;
    };
  }, [firebaseUser, profile]);

  return { client, error };
}
