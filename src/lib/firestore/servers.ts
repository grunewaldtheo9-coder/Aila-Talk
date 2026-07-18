import {
  arrayRemove,
  arrayUnion,
  doc,
  documentId,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import {
  categoriesCol,
  channelsCol,
  membersCol,
  rolesCol,
  serversCol,
} from "@/lib/firestore/collections";
import {
  DEFAULT_ROLE_PERMISSIONS,
  ROLE_COLORS,
  ROLE_LABELS,
  type AilaCategory,
  type AilaChannel,
  type AilaServer,
  type Role,
  type RoleName,
  type ServerMember,
} from "@/types";

function randomInviteCode() {
  return Math.random().toString(36).slice(2, 9);
}

const ROLE_ORDER: RoleName[] = ["owner", "administrator", "moderator", "member", "guest"];

export async function createServer(ownerUid: string, name: string, description?: string) {
  const serverRef = doc(serversCol());
  const server: AilaServer = {
    id: serverRef.id,
    name,
    description,
    ownerId: ownerUid,
    memberIds: [ownerUid],
    roleIds: [],
    inviteCode: randomInviteCode(),
    createdAt: Date.now(),
  };
  await setDoc(serverRef, server);

  const roleIds: string[] = [];
  for (const [i, roleName] of ROLE_ORDER.entries()) {
    const roleRef = doc(rolesCol(serverRef.id));
    const role: Role = {
      id: roleRef.id,
      name: roleName,
      label: ROLE_LABELS[roleName],
      color: ROLE_COLORS[roleName],
      permissions: DEFAULT_ROLE_PERMISSIONS[roleName],
      position: i,
    };
    await setDoc(roleRef, role);
    roleIds.push(roleRef.id);
  }
  await updateDoc(serverRef, { roleIds });

  const ownerRole = roleIds[0];
  const memberRef = doc(membersCol(serverRef.id), ownerUid);
  const member: ServerMember = {
    uid: ownerUid,
    serverId: serverRef.id,
    roleIds: [ownerRole],
    joinedAt: Date.now(),
  };
  await setDoc(memberRef, member);

  await seedDefaultCategoriesAndChannels(serverRef.id);

  await updateDoc(doc(db, "users", ownerUid), { serverIds: arrayUnion(serverRef.id) });

  return serverRef.id;
}

export async function seedDefaultCategoriesAndChannels(serverId: string) {
  const structure: { category: string; channels: { name: string; type: AilaChannel["type"]; isPrivate?: boolean; isTopSecret?: boolean }[] }[] = [
    {
      category: "INFORMATION",
      channels: [
        { name: "announcements", type: "text" },
        { name: "rules", type: "text" },
      ],
    },
    {
      category: "DEVELOPMENT",
      channels: [
        { name: "programming", type: "text" },
        { name: "projects", type: "text" },
      ],
    },
    {
      category: "COMMUNITY",
      channels: [
        { name: "general", type: "text" },
        { name: "discussions", type: "text" },
      ],
    },
    {
      category: "PRIVATE",
      channels: [{ name: "confidential", type: "text", isPrivate: true }],
    },
  ];

  for (const [ci, group] of structure.entries()) {
    const catRef = doc(categoriesCol(serverId));
    const category: AilaCategory = {
      id: catRef.id,
      serverId,
      name: group.category,
      position: ci,
      isPrivate: group.category === "PRIVATE",
    };
    await setDoc(catRef, category);

    for (const [chi, ch] of group.channels.entries()) {
      const chRef = doc(channelsCol(serverId));
      const channel: AilaChannel = {
        id: chRef.id,
        serverId,
        categoryId: catRef.id,
        name: ch.name,
        type: ch.type,
        position: chi,
        isPrivate: !!ch.isPrivate,
        isTopSecret: !!ch.isTopSecret,
        streamChannelId: `${serverId}-${chRef.id}`.slice(0, 60),
        livekitRoomName: ch.type !== "text" ? `${serverId}-${chRef.id}` : undefined,
        createdAt: Date.now(),
      };
      await setDoc(chRef, channel);
    }
  }
}

export async function joinServerByInvite(uid: string, inviteCode: string) {
  const q = query(serversCol(), where("inviteCode", "==", inviteCode));
  const snap = await getDocs(q);
  if (snap.empty) throw new Error("Invalid invite code.");
  const serverDoc = snap.docs[0];
  const server = serverDoc.data() as AilaServer;

  if (server.memberIds.includes(uid)) return server.id;

  await runTransaction(db, async (tx) => {
    tx.update(doc(serversCol(), server.id), { memberIds: arrayUnion(uid) });
    tx.update(doc(db, "users", uid), { serverIds: arrayUnion(server.id) });
  });

  const roles = await getDocs(rolesCol(server.id));
  const memberRole = roles.docs.find((d) => (d.data() as Role).name === "member");
  const memberRef = doc(membersCol(server.id), uid);
  const member: ServerMember = {
    uid,
    serverId: server.id,
    roleIds: memberRole ? [memberRole.id] : [],
    joinedAt: Date.now(),
  };
  await setDoc(memberRef, member);

  return server.id;
}

export async function leaveServer(uid: string, serverId: string) {
  await updateDoc(doc(serversCol(), serverId), { memberIds: arrayRemove(uid) });
  await updateDoc(doc(db, "users", uid), { serverIds: arrayRemove(serverId) });
}

export function subscribeToServer(serverId: string, cb: (server: AilaServer | null) => void) {
  return onSnapshot(doc(serversCol(), serverId), (snap) => cb(snap.exists() ? (snap.data() as AilaServer) : null));
}

export function subscribeToUserServers(serverIds: string[], cb: (servers: AilaServer[]) => void) {
  if (serverIds.length === 0) {
    cb([]);
    return () => {};
  }
  // Firestore "in" queries support at most 30 values; chunk defensively.
  const chunks: string[][] = [];
  for (let i = 0; i < serverIds.length; i += 30) chunks.push(serverIds.slice(i, i + 30));

  const byChunk = new Map<number, AilaServer[]>();
  const unsubs = chunks.map((chunk, idx) => {
    const q = query(serversCol(), where(documentId(), "in", chunk));
    return onSnapshot(q, (snap) => {
      byChunk.set(idx, snap.docs.map((d) => d.data() as AilaServer));
      cb(Array.from(byChunk.values()).flat());
    });
  });

  return () => unsubs.forEach((u) => u());
}

export function subscribeToCategories(serverId: string, cb: (categories: AilaCategory[]) => void) {
  const q = query(categoriesCol(serverId), orderBy("position", "asc"));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as AilaCategory)));
}

export function subscribeToChannel(serverId: string, channelId: string, cb: (channel: AilaChannel | null) => void) {
  return onSnapshot(doc(channelsCol(serverId), channelId), (snap) =>
    cb(snap.exists() ? (snap.data() as AilaChannel) : null)
  );
}

export function subscribeToChannels(serverId: string, cb: (channels: AilaChannel[]) => void) {
  const q = query(channelsCol(serverId), orderBy("position", "asc"));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as AilaChannel)));
}

export function subscribeToRoles(serverId: string, cb: (roles: Role[]) => void) {
  const q = query(rolesCol(serverId), orderBy("position", "asc"));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as Role)));
}

export function subscribeToMembers(serverId: string, cb: (members: ServerMember[]) => void) {
  return onSnapshot(membersCol(serverId), (snap) => cb(snap.docs.map((d) => d.data() as ServerMember)));
}

export async function createChannel(
  serverId: string,
  categoryId: string,
  name: string,
  type: AilaChannel["type"],
  opts?: { isPrivate?: boolean; isTopSecret?: boolean; allowedRoleIds?: string[]; allowedUserIds?: string[] }
) {
  const chRef = doc(channelsCol(serverId));
  const channel: AilaChannel = {
    id: chRef.id,
    serverId,
    categoryId,
    name: name.toLowerCase().replace(/\s+/g, "-"),
    type,
    position: 999,
    isPrivate: !!opts?.isPrivate,
    isTopSecret: !!opts?.isTopSecret,
    allowedRoleIds: opts?.allowedRoleIds,
    allowedUserIds: opts?.allowedUserIds,
    streamChannelId: `${serverId}-${chRef.id}`.slice(0, 60),
    livekitRoomName: type !== "text" ? `${serverId}-${chRef.id}` : undefined,
    createdAt: Date.now(),
  };
  await setDoc(chRef, channel);
  return channel;
}

export async function createCategory(serverId: string, name: string, isPrivate = false) {
  const catRef = doc(categoriesCol(serverId));
  const category: AilaCategory = { id: catRef.id, serverId, name: name.toUpperCase(), position: 999, isPrivate };
  await setDoc(catRef, category);
  return category;
}

export async function getMemberRoleIds(serverId: string, uid: string): Promise<string[]> {
  const snap = await getDoc(doc(membersCol(serverId), uid));
  if (!snap.exists()) return [];
  return (snap.data() as ServerMember).roleIds ?? [];
}

export async function updateMemberRoles(serverId: string, uid: string, roleIds: string[]) {
  await updateDoc(doc(membersCol(serverId), uid), { roleIds });
}

export async function kickMember(serverId: string, uid: string) {
  await leaveServer(uid, serverId);
}
