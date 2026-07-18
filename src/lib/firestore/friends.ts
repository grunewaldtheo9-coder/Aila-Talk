import {
  arrayRemove,
  arrayUnion,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { friendRequestsCol, notificationsCol, usersCol } from "@/lib/firestore/collections";
import type { AilaUser, FriendRequest } from "@/types";

export async function sendFriendRequest(fromUid: string, toUsername: string) {
  const q = query(usersCol(), where("username", "==", toUsername));
  const snap = await getDocs(q);
  if (snap.empty) throw new Error("No user found with that username.");
  const toUser = snap.docs[0].data() as AilaUser;
  if (toUser.uid === fromUid) throw new Error("You can't friend yourself.");

  const reqRef = doc(friendRequestsCol());
  const request: FriendRequest = {
    id: reqRef.id,
    fromUid,
    toUid: toUser.uid,
    status: "pending",
    createdAt: Date.now(),
  };
  await setDoc(reqRef, request);

  await setDoc(doc(notificationsCol(toUser.uid)), {
    id: reqRef.id,
    uid: toUser.uid,
    type: "friend_request",
    title: "New friend request",
    body: "You have a new friend request on Aila Talk.",
    read: false,
    link: "/app/friends/requests",
    createdAt: Date.now(),
  });

  return request;
}

export async function respondToFriendRequest(request: FriendRequest, accept: boolean) {
  await updateDoc(doc(friendRequestsCol(), request.id), { status: accept ? "accepted" : "declined" });
  if (accept) {
    await updateDoc(doc(usersCol(), request.fromUid), { friendIds: arrayUnion(request.toUid) });
    await updateDoc(doc(usersCol(), request.toUid), { friendIds: arrayUnion(request.fromUid) });
  }
}

export async function removeFriend(uidA: string, uidB: string) {
  await updateDoc(doc(usersCol(), uidA), { friendIds: arrayRemove(uidB) });
  await updateDoc(doc(usersCol(), uidB), { friendIds: arrayRemove(uidA) });
}

export function subscribeToIncomingRequests(uid: string, cb: (requests: FriendRequest[]) => void) {
  const q = query(friendRequestsCol(), where("toUid", "==", uid), where("status", "==", "pending"));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as FriendRequest)));
}
