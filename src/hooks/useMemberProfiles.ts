"use client";

import { useEffect, useState } from "react";
import { getUserProfiles } from "@/lib/firebase/firestore";
import type { UserProfile } from "@/types";

export function useMemberProfiles(uids: string[]) {
  const [profiles, setProfiles] = useState<Record<string, UserProfile>>({});
  const key = uids.slice().sort().join(",");

  useEffect(() => {
    if (!uids.length) {
      setProfiles({});
      return;
    }
    let cancelled = false;
    getUserProfiles(uids).then((result) => {
      if (!cancelled) setProfiles(result);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return profiles;
}
