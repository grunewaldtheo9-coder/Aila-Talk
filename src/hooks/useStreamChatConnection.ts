"use client";

import { useEffect, useState } from "react";
import type { StreamChat } from "stream-chat";
import { useAuth } from "@/contexts/AuthContext";
import { connectStreamUser } from "@/lib/stream/client";

/** Connects the current user to Stream Chat and returns the ready client instance. */
export function useStreamChatConnection() {
  const { user, profile } = useAuth();
  const [client, setClient] = useState<StreamChat | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!user || !profile) return;

    connectStreamUser(user.uid, profile.displayName || profile.username, profile.avatarUrl)
      .then((connected) => {
        if (!cancelled) setClient(connected);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to connect chat.");
      });

    return () => {
      cancelled = true;
    };
  }, [user, profile]);

  return { client, error };
}
