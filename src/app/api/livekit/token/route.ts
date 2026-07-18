import { NextRequest, NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { requireUser, UnauthorizedError } from "@/lib/api/requireUser";
import { getAdminDb } from "@/lib/firebase/admin";
import { hasPermission } from "@/lib/permissions";
import type { RoleName } from "@/types";

interface TokenRequestBody {
  room: string;
  serverId?: string;
  topSecret?: boolean;
}

export async function POST(request: NextRequest) {
  try {
    const decoded = await requireUser(request);
    const body: TokenRequestBody = await request.json();
    const { room, serverId, topSecret } = body;

    if (!room) {
      return NextResponse.json({ error: "Missing room name." }, { status: 400 });
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    if (!apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "LiveKit is not configured on the server." },
        { status: 500 }
      );
    }

    // Top Secret rooms and server-scoped rooms require verified membership +
    // role checks, resolved from Firestore rather than trusting the client.
    if (serverId) {
      const db = getAdminDb();
      const serverSnap = await db.collection("servers").doc(serverId).get();
      const memberSnap = await db
        .collection("servers")
        .doc(serverId)
        .collection("members")
        .doc(decoded.uid)
        .get();

      if (!serverSnap.exists || !memberSnap.exists) {
        return NextResponse.json({ error: "Not a member of this server." }, { status: 403 });
      }

      if (topSecret) {
        const server = serverSnap.data();
        const roles = (memberSnap.data()?.roles ?? []) as RoleName[];
        const topSecretMemberIds: string[] = server?.topSecretMemberIds ?? [];
        const authorized =
          topSecretMemberIds.includes(decoded.uid) || hasPermission(roles, "accessPrivateRooms");
        if (!authorized) {
          return NextResponse.json(
            { error: "You do not have access to the Top Secret room." },
            { status: 403 }
          );
        }
      }
    }

    const userSnap = await getAdminDb().collection("users").doc(decoded.uid).get();
    const profile = userSnap.data();

    const token = new AccessToken(apiKey, apiSecret, {
      identity: decoded.uid,
      name: profile?.displayName ?? profile?.username ?? decoded.uid,
      metadata: JSON.stringify({ avatarUrl: profile?.avatarUrl ?? null }),
      ttl: "6h",
    });

    token.addGrant({
      room,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
      canUpdateOwnMetadata: true,
    });

    return NextResponse.json({ token: await token.toJwt(), url: process.env.NEXT_PUBLIC_LIVEKIT_URL });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("[livekit/token]", error);
    return NextResponse.json({ error: "Failed to mint LiveKit token." }, { status: 500 });
  }
}
