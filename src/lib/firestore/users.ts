import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "@/lib/firebase/client";
import type { AilaUser } from "@/types";

function dicebearAvatar(seed: string) {
  return `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(seed)}&backgroundType=gradientLinear`;
}

export async function ensureUserProfile(user: User, username?: string): Promise<AilaUser> {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    return snap.data() as AilaUser;
  }

  const profile: AilaUser = {
    uid: user.uid,
    username: username ?? (user.email ? user.email.split("@")[0] : `user${user.uid.slice(0, 6)}`),
    displayName: user.displayName ?? username ?? "New Aila User",
    email: user.email ?? "",
    avatarUrl: user.photoURL ?? dicebearAvatar(user.uid),
    bio: "",
    status: "online",
    createdAt: Date.now(),
    emailVerified: user.emailVerified,
    serverIds: [],
    friendIds: [],
    settings: {
      theme: "dark",
      notifications: true,
      twoFactorEnabled: false,
    },
  };

  await setDoc(ref, profile);
  return profile;
}

export function subscribeToUserProfile(uid: string, cb: (user: AilaUser | null) => void) {
  return onSnapshot(doc(db, "users", uid), (snap) => {
    cb(snap.exists() ? (snap.data() as AilaUser) : null);
  });
}

export async function updateUserProfile(uid: string, updates: Partial<AilaUser>) {
  await updateDoc(doc(db, "users", uid), updates as Record<string, unknown>);
}

export async function setUserPresence(uid: string, status: AilaUser["status"]) {
  await updateDoc(doc(db, "users", uid), { status, lastSeen: serverTimestamp() });
}
