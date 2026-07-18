/**
 * Seeds a demo "Aila Company Server" for a given owner.
 *
 * Usage:
 *   OWNER_UID=<firebase-uid> npm run seed
 *
 * Requires FIREBASE_SERVICE_ACCOUNT_KEY (and NEXT_PUBLIC_FIREBASE_PROJECT_ID)
 * in the environment — see .env.example.
 */
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

const DEFAULT_ROLE_PERMISSIONS = {
  owner: { manageServer: true, createChannels: true, deleteMessages: true, manageMembers: true, accessPrivateRooms: true },
  administrator: { manageServer: true, createChannels: true, deleteMessages: true, manageMembers: true, accessPrivateRooms: true },
  moderator: { manageServer: false, createChannels: false, deleteMessages: true, manageMembers: true, accessPrivateRooms: false },
  member: { manageServer: false, createChannels: false, deleteMessages: false, manageMembers: false, accessPrivateRooms: false },
  guest: { manageServer: false, createChannels: false, deleteMessages: false, manageMembers: false, accessPrivateRooms: false },
} as const;

const ROLE_COLORS: Record<string, string> = {
  owner: "#f5a524",
  administrator: "#f04868",
  moderator: "#22c3a6",
  member: "#8b8d98",
  guest: "#5c5e6b",
};

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  administrator: "Administrator",
  moderator: "Moderator",
  member: "Member",
  guest: "Guest",
};

const STRUCTURE: { category: string; channels: { name: string; type: "text" | "voice" | "video" }[] }[] = [
  { category: "COMPANY", channels: [{ name: "announcements", type: "text" }, { name: "updates", type: "text" }] },
  { category: "DEVELOPMENT", channels: [{ name: "coding", type: "text" }, { name: "roadmap", type: "text" }] },
  { category: "MEETINGS", channels: [{ name: "team-meeting", type: "video" }, { name: "private-meeting", type: "video" }] },
];

async function main() {
  const ownerUid = process.env.OWNER_UID;
  if (!ownerUid) {
    console.error("Set OWNER_UID to the Firebase uid that should own the seeded server.");
    process.exit(1);
  }

  const serviceAccountRaw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!serviceAccountRaw) {
    console.error("Set FIREBASE_SERVICE_ACCOUNT_KEY in your environment (see .env.example).");
    process.exit(1);
  }
  const serviceAccount = JSON.parse(
    serviceAccountRaw.trim().startsWith("{") ? serviceAccountRaw : Buffer.from(serviceAccountRaw, "base64").toString("utf-8")
  );

  if (!getApps().length) {
    initializeApp({ credential: cert(serviceAccount), projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID });
  }
  const db = getFirestore();

  const serverRef = db.collection("servers").doc();
  const now = Date.now();
  const inviteCode = Math.random().toString(36).slice(2, 9);

  await serverRef.set({
    id: serverRef.id,
    name: "Aila Company Server",
    description: "The official workspace of Aila Company Solutions.",
    ownerId: ownerUid,
    memberIds: [ownerUid],
    roleIds: [],
    inviteCode,
    createdAt: now,
  });

  const roleIds: string[] = [];
  for (const [i, roleName] of Object.keys(DEFAULT_ROLE_PERMISSIONS).entries()) {
    const roleRef = serverRef.collection("roles").doc();
    await roleRef.set({
      id: roleRef.id,
      name: roleName,
      label: ROLE_LABELS[roleName],
      color: ROLE_COLORS[roleName],
      permissions: DEFAULT_ROLE_PERMISSIONS[roleName as keyof typeof DEFAULT_ROLE_PERMISSIONS],
      position: i,
    });
    roleIds.push(roleRef.id);
  }
  await serverRef.update({ roleIds });

  await serverRef.collection("members").doc(ownerUid).set({
    uid: ownerUid,
    serverId: serverRef.id,
    roleIds: [roleIds[0]],
    joinedAt: now,
  });

  for (const [ci, group] of STRUCTURE.entries()) {
    const catRef = serverRef.collection("categories").doc();
    await catRef.set({ id: catRef.id, serverId: serverRef.id, name: group.category, position: ci });

    for (const [chi, ch] of group.channels.entries()) {
      const chRef = serverRef.collection("channels").doc();
      await chRef.set({
        id: chRef.id,
        serverId: serverRef.id,
        categoryId: catRef.id,
        name: ch.name,
        type: ch.type,
        position: chi,
        isPrivate: false,
        isTopSecret: false,
        streamChannelId: `${serverRef.id}-${chRef.id}`.slice(0, 60),
        livekitRoomName: ch.type !== "text" ? `${serverRef.id}-${chRef.id}` : null,
        createdAt: now,
      });
    }
  }

  await db.doc(`users/${ownerUid}`).set(
    { serverIds: (await db.doc(`users/${ownerUid}`).get()).data()?.serverIds?.concat(serverRef.id) ?? [serverRef.id] },
    { merge: true }
  );

  console.log(`Seeded "Aila Company Server" (${serverRef.id}) with invite code: ${inviteCode}`);
  console.log(`Timestamp: ${Timestamp.now().toDate().toISOString()}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
