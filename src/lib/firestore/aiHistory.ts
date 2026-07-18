import { doc, limit, onSnapshot, orderBy, query, setDoc, where } from "firebase/firestore";
import { aiHistoryCol } from "@/lib/firestore/collections";
import type { AiHistoryEntry, AiHistoryScope } from "@/types";

export async function appendAiHistory(
  uid: string,
  scope: AiHistoryScope,
  scopeId: string,
  role: "user" | "assistant",
  content: string
) {
  const ref = doc(aiHistoryCol(uid));
  const entry: AiHistoryEntry = { id: ref.id, uid, scope, scopeId, role, content, createdAt: Date.now() };
  await setDoc(ref, entry);
  return entry;
}

export function subscribeToAiHistory(
  uid: string,
  scopeId: string,
  cb: (entries: AiHistoryEntry[]) => void
) {
  const q = query(
    aiHistoryCol(uid),
    where("scopeId", "==", scopeId),
    orderBy("createdAt", "asc"),
    limit(200)
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as AiHistoryEntry)));
}
