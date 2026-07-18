import { NextRequest, NextResponse } from "next/server";
import { StreamChat } from "stream-chat";
import { requireUser, UnauthorizedError } from "@/lib/api/requireUser";
import { getAdminDb } from "@/lib/firebase/admin";

/** Mints a short-lived Stream Chat user token and upserts the Stream user profile. */
export async function POST(request: NextRequest) {
  try {
    const decoded = await requireUser(request);
    const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
    const apiSecret = process.env.STREAM_API_SECRET;

    if (!apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Stream Chat is not configured on the server." },
        { status: 500 }
      );
    }

    const serverClient = StreamChat.getInstance(apiKey, apiSecret);

    const profileSnap = await getAdminDb().collection("users").doc(decoded.uid).get();
    const profile = profileSnap.data();

    await serverClient.upsertUser({
      id: decoded.uid,
      name: profile?.displayName ?? profile?.username ?? decoded.uid,
      image: profile?.avatarUrl ?? undefined,
    });

    const token = serverClient.createToken(decoded.uid);

    return NextResponse.json({ token, apiKey, userId: decoded.uid });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("[stream/token]", error);
    return NextResponse.json({ error: "Failed to mint Stream token." }, { status: 500 });
  }
}
