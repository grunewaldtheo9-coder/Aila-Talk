"use client";

import { authFetch } from "@/lib/api/authFetch";

interface LiveKitTokenResponse {
  token: string;
  url: string;
}

export async function fetchLiveKitToken(
  room: string,
  options?: { serverId?: string; topSecret?: boolean }
): Promise<LiveKitTokenResponse> {
  const res = await authFetch("/api/livekit/token", {
    method: "POST",
    body: JSON.stringify({ room, ...options }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Failed to fetch LiveKit token.");
  }
  return res.json();
}
