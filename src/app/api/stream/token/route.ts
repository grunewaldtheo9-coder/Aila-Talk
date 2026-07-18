import { NextRequest, NextResponse } from "next/server";
import { StreamChat } from "stream-chat";
import { getAdminAuth } from "@/lib/firebase/admin";

export async function POST(req: NextRequest) {
  const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
  const apiSecret = process.env.STREAM_API_SECRET;
  if (!apiKey || !apiSecret) {
    return NextResponse.json({ error: "Stream Chat is not configured on the server." }, { status: 503 });
  }

  const authHeader = req.headers.get("authorization");
  const idToken = authHeader?.replace("Bearer ", "");
  if (!idToken) {
    return NextResponse.json({ error: "Missing Firebase ID token." }, { status: 401 });
  }

  let uid: string;
  let displayName: string | undefined;
  let photoURL: string | undefined;
  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken);
    uid = decoded.uid;
    displayName = decoded.name as string | undefined;
    photoURL = decoded.picture as string | undefined;
  } catch {
    return NextResponse.json({ error: "Invalid session." }, { status: 401 });
  }

  const serverClient = StreamChat.getInstance(apiKey, apiSecret);
  await serverClient.upsertUser({ id: uid, name: displayName, image: photoURL });
  const token = serverClient.createToken(uid);

  return NextResponse.json({ token, apiKey, userId: uid });
}
