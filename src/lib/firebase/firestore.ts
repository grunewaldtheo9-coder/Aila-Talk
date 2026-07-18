"use client";

import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./client";
import type {
  AilaNotification,
  AilaServer,
  FriendRelationship,
  Meeting,
  RoleName,
  ServerCategory,
  ServerChannel,
  ServerMember,
  UserProfile,
} from "@/types";

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export function watchUserProfile(
  uid: string,
  callback: (profile: UserProfile | null) => void
): Unsubscribe {
  return onSnapshot(doc(db, "users", uid), (snap) => {
    callback(snap.exists() ? (snap.data() as UserProfile) : null);
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

/** Fetches multiple user profiles in batches of 10 (Firestore `in` query limit). */
export async function getUserProfiles(uids: string[]): Promise<Record<string, UserProfile>> {
  const unique = Array.from(new Set(uids)).filter(Boolean);
  if (!unique.length) return {};

  const chunks: string[][] = [];
  for (let i = 0; i < unique.length; i += 10) chunks.push(unique.slice(i, i + 10));

  const results = await Promise.all(
    chunks.map((chunk) =>
      getDocs(query(collection(db, "users"), where("uid", "in", chunk)))
    )
  );

  const profiles: Record<string, UserProfile> = {};
  for (const snap of results) {
    for (const docSnap of snap.docs) {
      const data = docSnap.data() as UserProfile;
      profiles[data.uid] = data;
    }
  }
  return profiles;
}

export async function findUserByUsernameOrEmail(value: string): Promise<UserProfile | null> {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;

  const byUsername = await getDocs(
    query(collection(db, "users"), where("username", "==", normalized))
  );
  if (!byUsername.empty) return byUsername.docs[0].data() as UserProfile;

  const byEmail = await getDocs(query(collection(db, "users"), where("email", "==", normalized)));
  if (!byEmail.empty) return byEmail.docs[0].data() as UserProfile;

  return null;
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>) {
  await updateDoc(doc(db, "users", uid), { ...data, updatedAt: serverTimestamp() });
}

export async function setUserStatus(uid: string, status: UserProfile["status"]) {
  await updateDoc(doc(db, "users", uid), { status, updatedAt: serverTimestamp() });
}

// ---------------------------------------------------------------------------
// Servers / Categories / Channels
// ---------------------------------------------------------------------------

export function watchUserServers(
  uid: string,
  callback: (servers: AilaServer[]) => void
): Unsubscribe {
  const q = query(collection(db, "servers"), where("memberIds", "array-contains", uid));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AilaServer));
  });
}

export async function createServer(
  name: string,
  ownerId: string
): Promise<string> {
  const ref = await addDoc(collection(db, "servers"), {
    name,
    ownerId,
    memberIds: [ownerId],
    createdAt: Date.now(),
    inviteCode: Math.random().toString(36).slice(2, 10),
    topSecretEnabled: false,
    topSecretMemberIds: [ownerId],
  });

  await setDoc(doc(db, "servers", ref.id, "members", ownerId), {
    uid: ownerId,
    serverId: ref.id,
    roles: ["owner"] as RoleName[],
    joinedAt: Date.now(),
  });

  return ref.id;
}

export async function joinServerByInvite(inviteCode: string, uid: string) {
  const q = query(collection(db, "servers"), where("inviteCode", "==", inviteCode));
  const snap = await getDocs(q);
  if (snap.empty) throw new Error("Invalid invite code.");
  const serverDoc = snap.docs[0];
  await updateDoc(doc(db, "servers", serverDoc.id), { memberIds: arrayUnion(uid) });
  await setDoc(doc(db, "servers", serverDoc.id, "members", uid), {
    uid,
    serverId: serverDoc.id,
    roles: ["member"] as RoleName[],
    joinedAt: Date.now(),
  });
  return serverDoc.id;
}

export function watchCategories(
  serverId: string,
  callback: (categories: ServerCategory[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "servers", serverId, "categories"),
    orderBy("position", "asc")
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ServerCategory));
  });
}

export function watchChannels(
  serverId: string,
  callback: (channels: ServerChannel[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "servers", serverId, "channels"),
    orderBy("position", "asc")
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ServerChannel));
  });
}

export async function createCategory(
  serverId: string,
  name: string,
  position: number,
  restricted = false
) {
  const ref = await addDoc(collection(db, "servers", serverId, "categories"), {
    serverId,
    name,
    position,
    restricted,
  });
  return ref.id;
}

export async function createChannel(
  serverId: string,
  categoryId: string,
  name: string,
  type: ServerChannel["type"],
  position: number,
  restricted = false
) {
  const ref = await addDoc(collection(db, "servers", serverId, "channels"), {
    serverId,
    categoryId,
    name,
    type,
    position,
    restricted,
    streamChannelId: `${serverId}-${name}`,
    livekitRoomName:
      type === "voice" || type === "video" || type === "top-secret"
        ? `${serverId}-${name}`
        : undefined,
  });
  return ref.id;
}

export function watchMembers(
  serverId: string,
  callback: (members: ServerMember[]) => void
): Unsubscribe {
  return onSnapshot(collection(db, "servers", serverId, "members"), (snap) => {
    callback(snap.docs.map((d) => d.data() as ServerMember));
  });
}

export async function updateMemberRoles(
  serverId: string,
  uid: string,
  roles: RoleName[]
) {
  await updateDoc(doc(db, "servers", serverId, "members", uid), { roles });
}

export async function grantTopSecretAccess(serverId: string, uid: string) {
  await updateDoc(doc(db, "servers", serverId), {
    topSecretMemberIds: arrayUnion(uid),
  });
}

export async function revokeTopSecretAccess(serverId: string, uid: string) {
  await updateDoc(doc(db, "servers", serverId), {
    topSecretMemberIds: arrayRemove(uid),
  });
}

// ---------------------------------------------------------------------------
// Friends
// ---------------------------------------------------------------------------

export async function sendFriendRequest(requesterId: string, addresseeId: string) {
  await addDoc(collection(db, "friends"), {
    requesterId,
    addresseeId,
    status: "pending",
    createdAt: Date.now(),
  });
}

export async function respondToFriendRequest(
  id: string,
  response: "accepted" | "blocked"
) {
  await updateDoc(doc(db, "friends", id), { status: response });
}

export function watchFriendRelationships(
  uid: string,
  callback: (relationships: FriendRelationship[]) => void
): Unsubscribe {
  // Firestore doesn't support OR queries across two different fields in one
  // listener, so we merge results from two independent listeners.
  let requested: FriendRelationship[] = [];
  let received: FriendRelationship[] = [];

  const emit = () => callback([...requested, ...received]);

  const unsubA = onSnapshot(
    query(collection(db, "friends"), where("requesterId", "==", uid)),
    (snap) => {
      requested = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FriendRelationship);
      emit();
    }
  );

  const unsubB = onSnapshot(
    query(collection(db, "friends"), where("addresseeId", "==", uid)),
    (snap) => {
      received = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FriendRelationship);
      emit();
    }
  );

  return () => {
    unsubA();
    unsubB();
  };
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export function watchNotifications(
  uid: string,
  callback: (notifications: AilaNotification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "notifications"),
    where("userId", "==", uid),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AilaNotification));
  });
}

export async function createNotification(
  notification: Omit<AilaNotification, "id" | "createdAt" | "read">
) {
  await addDoc(collection(db, "notifications"), {
    ...notification,
    read: false,
    createdAt: Date.now(),
  });
}

export async function markNotificationRead(id: string) {
  await updateDoc(doc(db, "notifications", id), { read: true });
}

// ---------------------------------------------------------------------------
// Meetings
// ---------------------------------------------------------------------------

export async function createMeeting(
  meeting: Omit<Meeting, "id" | "createdAt">
): Promise<string> {
  const ref = await addDoc(collection(db, "meetings"), {
    ...meeting,
    createdAt: Date.now(),
  });
  return ref.id;
}

export function watchUserMeetings(
  uid: string,
  callback: (meetings: Meeting[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "meetings"),
    where("participantIds", "array-contains", uid),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Meeting));
  });
}

export async function saveMeetingAiSummary(
  meetingId: string,
  summary: string,
  notes: string[],
  tasks: { title: string; assignee?: string }[]
) {
  await updateDoc(doc(db, "meetings", meetingId), {
    aiSummary: summary,
    aiNotes: notes,
    aiTasks: tasks,
    endedAt: Date.now(),
  });
}
