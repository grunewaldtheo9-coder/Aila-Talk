"use client";

import { auth } from "@/lib/firebase/client";

/** Fetch wrapper that attaches the current user's Firebase ID token as a Bearer header. */
export async function authFetch(input: string, init: RequestInit = {}) {
  const token = await auth.currentUser?.getIdToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(input, { ...init, headers });
}
