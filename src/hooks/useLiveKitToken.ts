"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";

export type LiveKitTarget =
  | { serverId: string; channelId: string; meetingId?: undefined }
  | { meetingId: string; serverId?: undefined; channelId?: undefined };

export function useLiveKitToken(target: LiveKitTarget | undefined) {
  const { firebaseUser } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const targetKey = target ? JSON.stringify(target) : "";

  useEffect(() => {
    let cancelled = false;
    if (!target || !firebaseUser) return;

    async function fetchToken() {
      setLoading(true);
      setError(null);
      try {
        const idToken = await firebaseUser!.getIdToken();
        const res = await fetch("/api/livekit/token", {
          method: "POST",
          headers: { Authorization: `Bearer ${idToken}`, "Content-Type": "application/json" },
          body: JSON.stringify(target),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to join room.");
        if (!cancelled) {
          setToken(data.token);
          setUrl(data.url);
        }
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchToken();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetKey, firebaseUser]);

  return { token, url, error, loading };
}
