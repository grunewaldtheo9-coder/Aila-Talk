import { AccessToken } from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";

interface ChannelDoc {
  id: string;
  serverId: string;
  livekitRoomName?: string;
  isPrivate: boolean;
  isTopSecret?: boolean;
  allowedRoleIds?: string[];
  allowedUserIds?: string[];
}

interface MemberDoc {
  roleIds: string[];
}

interface RoleDoc {
  id: string;
  permissions: { accessPrivateRooms: boolean };
}

interface MeetingDoc {
  id: string;
  hostUid: string;
  participantUids: string[];
  livekitRoomName: string;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const livekitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;
  if (!apiKey || !apiSecret || !livekitUrl) {
    return NextResponse.json({ error: "LiveKit is not configured on the server." }, { status: 503 });
  }

  const authHeader = req.headers.get("authorization");
  const idToken = authHeader?.replace("Bearer ", "");
  if (!idToken) {
    return NextResponse.json({ error: "Missing Firebase ID token." }, { status: 401 });
  }

  let uid: string;
  let name: string | undefined;
  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken);
    uid = decoded.uid;
    name = (decoded.name as string | undefined) ?? decoded.email ?? uid;
  } catch {
    return NextResponse.json({ error: "Invalid session." }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    serverId?: string;
    channelId?: string;
    meetingId?: string;
  };

  const db = getAdminDb();
  let room: string;

  if (body.serverId && body.channelId) {
    const [channelSnap, memberSnap] = await Promise.all([
      db.doc(`servers/${body.serverId}/channels/${body.channelId}`).get(),
      db.doc(`servers/${body.serverId}/members/${uid}`).get(),
    ]);

    if (!channelSnap.exists) {
      return NextResponse.json({ error: "Voice channel not found." }, { status: 404 });
    }
    if (!memberSnap.exists) {
      return NextResponse.json({ error: "You are not a member of this server." }, { status: 403 });
    }

    const channel = channelSnap.data() as ChannelDoc;
    const member = memberSnap.data() as MemberDoc;

    if (channel.isTopSecret || channel.isPrivate) {
      if (channel.allowedUserIds && channel.allowedUserIds.length > 0) {
        if (!channel.allowedUserIds.includes(uid)) {
          return NextResponse.json({ error: "You do not have access to this room." }, { status: 403 });
        }
      } else {
        const rolesSnap = await db.collection(`servers/${body.serverId}/roles`).get();
        const roles = rolesSnap.docs.map((d) => d.data() as RoleDoc);
        const hasAccess = roles.some(
          (r) => member.roleIds.includes(r.id) && r.permissions?.accessPrivateRooms
        );
        if (!hasAccess) {
          return NextResponse.json({ error: "You do not have access to this room." }, { status: 403 });
        }
      }
    }

    room = channel.livekitRoomName ?? `${body.serverId}-${body.channelId}`;
  } else if (body.meetingId) {
    const meetingSnap = await db.doc(`meetings/${body.meetingId}`).get();
    if (!meetingSnap.exists) {
      return NextResponse.json({ error: "Meeting not found." }, { status: 404 });
    }
    const meeting = meetingSnap.data() as MeetingDoc;
    if (meeting.hostUid !== uid && !meeting.participantUids.includes(uid)) {
      return NextResponse.json({ error: "You are not invited to this meeting." }, { status: 403 });
    }
    room = meeting.livekitRoomName;
  } else {
    return NextResponse.json({ error: "Missing room reference." }, { status: 400 });
  }

  const token = new AccessToken(apiKey, apiSecret, { identity: uid, name });
  token.addGrant({
    room,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });

  return NextResponse.json({ token: await token.toJwt(), url: livekitUrl });
}
