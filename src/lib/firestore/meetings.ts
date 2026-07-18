import { arrayUnion, doc, onSnapshot, orderBy, query, setDoc, updateDoc, where } from "firebase/firestore";
import { meetingsCol } from "@/lib/firestore/collections";
import type { Meeting, MeetingKind } from "@/types";

export async function createMeeting(
  hostUid: string,
  title: string,
  kind: MeetingKind,
  opts?: { serverId?: string; scheduledFor?: number }
) {
  const ref = doc(meetingsCol());
  const meeting: Meeting = {
    id: ref.id,
    title,
    serverId: opts?.serverId,
    kind,
    hostUid,
    participantUids: [hostUid],
    livekitRoomName: `meeting-${ref.id}`,
    scheduledFor: opts?.scheduledFor,
    createdAt: Date.now(),
  };
  await setDoc(ref, meeting);
  return meeting;
}

export async function joinMeeting(meetingId: string, uid: string) {
  await updateDoc(doc(meetingsCol(), meetingId), {
    participantUids: arrayUnion(uid),
    startedAt: Date.now(),
  });
}

export async function endMeeting(meetingId: string, summary?: string) {
  await updateDoc(doc(meetingsCol(), meetingId), {
    endedAt: Date.now(),
    ...(summary ? { summary } : {}),
  });
}

export function subscribeToUserMeetings(uid: string, cb: (meetings: Meeting[]) => void) {
  const q = query(meetingsCol(), where("participantUids", "array-contains", uid), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as Meeting)));
}

export function subscribeToMeeting(meetingId: string, cb: (meeting: Meeting | null) => void) {
  return onSnapshot(doc(meetingsCol(), meetingId), (snap) => cb(snap.exists() ? (snap.data() as Meeting) : null));
}
