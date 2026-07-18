"use client";

import { useEffect, useState } from "react";
import { documentId, onSnapshot, query, where } from "firebase/firestore";
import { usersCol } from "@/lib/firestore/collections";
import type { AilaUser } from "@/types";

export function useUsersProfiles(uids: string[]) {
  const [profiles, setProfiles] = useState<Record<string, AilaUser>>({});
  const key = uids.slice().sort().join(",");

  useEffect(() => {
    if (uids.length === 0) {
      setProfiles({});
      return;
    }
    const chunks: string[][] = [];
    for (let i = 0; i < uids.length; i += 30) chunks.push(uids.slice(i, i + 30));

    const byChunk = new Map<number, AilaUser[]>();
    const unsubs = chunks.map((chunk, idx) => {
      const q = query(usersCol(), where(documentId(), "in", chunk));
      return onSnapshot(q, (snap) => {
        byChunk.set(idx, snap.docs.map((d) => d.data() as AilaUser));
        const merged: Record<string, AilaUser> = {};
        for (const list of byChunk.values()) {
          for (const u of list) merged[u.uid] = u;
        }
        setProfiles(merged);
      });
    });

    return () => unsubs.forEach((u) => u());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return profiles;
}
