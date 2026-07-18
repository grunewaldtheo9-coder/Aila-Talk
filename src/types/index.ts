// Core domain model for Aila Talk.
// These types mirror the shape of documents stored in Firebase Firestore.

export type RoleName = "owner" | "administrator" | "moderator" | "member" | "guest";

export type Permission =
  | "manageServer"
  | "createChannels"
  | "deleteMessages"
  | "manageMembers"
  | "accessPrivateRooms"
  | "manageRoles"
  | "kickMembers"
  | "banMembers"
  | "createInvites";

export const ROLE_PERMISSIONS: Record<RoleName, Permission[]> = {
  owner: [
    "manageServer",
    "createChannels",
    "deleteMessages",
    "manageMembers",
    "accessPrivateRooms",
    "manageRoles",
    "kickMembers",
    "banMembers",
    "createInvites",
  ],
  administrator: [
    "manageServer",
    "createChannels",
    "deleteMessages",
    "manageMembers",
    "accessPrivateRooms",
    "manageRoles",
    "kickMembers",
    "createInvites",
  ],
  moderator: ["deleteMessages", "manageMembers", "kickMembers", "createInvites"],
  member: ["createInvites"],
  guest: [],
};

export const ROLE_ORDER: RoleName[] = ["owner", "administrator", "moderator", "member", "guest"];

export interface UserProfile {
  uid: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  status: "online" | "idle" | "dnd" | "offline";
  customStatus?: string;
  bio?: string;
  emailVerified: boolean;
  createdAt: number;
  updatedAt: number;
  settings: {
    theme: "dark" | "darker" | "midnight";
    notifications: {
      messages: boolean;
      mentions: boolean;
      friendRequests: boolean;
      serverInvites: boolean;
      meetingReminders: boolean;
    };
    privacy: {
      allowDMsFromServerMembers: boolean;
      allowFriendRequests: boolean;
      showOnlineStatus: boolean;
    };
  };
}

export interface AilaServer {
  id: string;
  name: string;
  description?: string;
  iconUrl?: string | null;
  ownerId: string;
  memberIds: string[];
  createdAt: number;
  inviteCode: string;
  topSecretEnabled: boolean;
  topSecretMemberIds: string[];
}

export interface ServerCategory {
  id: string;
  serverId: string;
  name: string;
  position: number;
  restricted?: boolean;
}

export type ChannelType = "text" | "voice" | "video" | "top-secret";

export interface ServerChannel {
  id: string;
  serverId: string;
  categoryId: string;
  name: string;
  type: ChannelType;
  topic?: string;
  position: number;
  streamChannelId?: string;
  livekitRoomName?: string;
  restricted?: boolean;
  allowedRoles?: RoleName[];
}

export interface ServerMember {
  uid: string;
  serverId: string;
  roles: RoleName[];
  nickname?: string;
  joinedAt: number;
}

export interface FriendRelationship {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: "pending" | "accepted" | "blocked";
  createdAt: number;
}

export type NotificationType =
  | "message"
  | "mention"
  | "friend_request"
  | "server_invite"
  | "meeting_reminder";

export interface AilaNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  createdAt: number;
  link?: string;
}

export type MeetingKind = "team" | "community" | "top-secret" | "private";

export interface Meeting {
  id: string;
  title: string;
  kind: MeetingKind;
  serverId?: string;
  hostId: string;
  participantIds: string[];
  livekitRoomName: string;
  scheduledFor?: number;
  startedAt?: number;
  endedAt?: number;
  createdAt: number;
  aiSummary?: string;
  aiNotes?: string[];
  aiTasks?: { title: string; assignee?: string }[];
}

export interface AilaAiHistoryEntry {
  id: string;
  userId: string;
  context: "server" | "dm" | "meeting";
  contextId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

export const DEFAULT_SERVER_TEMPLATE = {
  name: "Aila Company Server",
  categories: [
    {
      name: "COMPANY",
      channels: [
        { name: "announcements", type: "text" as ChannelType },
        { name: "updates", type: "text" as ChannelType },
      ],
    },
    {
      name: "DEVELOPMENT",
      channels: [
        { name: "coding", type: "text" as ChannelType },
        { name: "roadmap", type: "text" as ChannelType },
      ],
    },
    {
      name: "MEETINGS",
      channels: [
        { name: "team-meeting", type: "video" as ChannelType },
        { name: "private-meeting", type: "video" as ChannelType },
      ],
    },
  ],
};

export const COMMUNITY_SERVER_TEMPLATE = {
  name: "Aila Community",
  categories: [
    {
      name: "INFORMATION",
      channels: [
        { name: "announcements", type: "text" as ChannelType },
        { name: "rules", type: "text" as ChannelType },
      ],
    },
    {
      name: "DEVELOPMENT",
      channels: [
        { name: "programming", type: "text" as ChannelType },
        { name: "projects", type: "text" as ChannelType },
      ],
    },
    {
      name: "COMMUNITY",
      channels: [
        { name: "general", type: "text" as ChannelType },
        { name: "discussions", type: "text" as ChannelType },
      ],
    },
    {
      name: "PRIVATE",
      restricted: true,
      channels: [{ name: "confidential", type: "text" as ChannelType, restricted: true }],
    },
  ],
};
