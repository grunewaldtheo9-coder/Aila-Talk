import { doc, limit, onSnapshot, orderBy, query, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { notificationsCol } from "@/lib/firestore/collections";
import type { AilaNotification, NotificationType } from "@/types";

export async function pushNotification(
  uid: string,
  type: NotificationType,
  title: string,
  body: string,
  link?: string
) {
  const ref = doc(notificationsCol(uid));
  const notification: AilaNotification = {
    id: ref.id,
    uid,
    type,
    title,
    body,
    read: false,
    link,
    createdAt: Date.now(),
  };
  await setDoc(ref, notification);
}

export function subscribeToNotifications(uid: string, cb: (notifications: AilaNotification[]) => void) {
  const q = query(notificationsCol(uid), orderBy("createdAt", "desc"), limit(50));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as AilaNotification)));
}

export async function markNotificationRead(uid: string, notificationId: string) {
  await updateDoc(doc(notificationsCol(uid), notificationId), { read: true });
}

export async function markAllNotificationsRead(uid: string, notifications: AilaNotification[]) {
  const batch = writeBatch(db);
  for (const n of notifications.filter((n) => !n.read)) {
    batch.update(doc(notificationsCol(uid), n.id), { read: true });
  }
  await batch.commit();
}
