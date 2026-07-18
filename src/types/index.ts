export type PresenceStatus = "online" | "idle" | "dnd" | "offline";

export type RoleName = "owner" | "administrator" | "moderator" | "member" | "guest";

export interface RolePermissions {
  manageServer: boolean;
  createChannels: boolean;
  deleteMessages: boolean;
  manageMembers: boolean;
  accessPrivateRooms: boolean;
}

export interface Role {
  id: string;
  name: RoleName;
  label: string;
  color: string;
  permissions: RolePermissions;
  position: number;
}

export interface AilaUser {
  uid: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string;
  bio: string;
  status: PresenceStatus;
  customStatus?: string;
  createdAt: number;
  emailVerified: boolean;
  serverIds: string[];
  friendIds: string[];
  settings: {
    theme: "dark" | "midnight";
    notifications: boolean;
    twoFactorEnabled: boolean;
  };
}

export type ChannelType = "text" | "voice" | "video";

export interface AilaChannel {
  id: string;
  serverId: string;
  categoryId: string;
  name: string;
  type: ChannelType;
  topic?: string;
  position: number;
  isPrivate: boolean;
  isTopSecret?: boolean;
  allowedRoleIds?: string[];
  allowedUserIds?: string[];
  streamChannelId?: string;
  livekitRoomName?: string;
  createdAt: number;
}

export interface AilaCategory {
  id: string;
  serverId: string;
  name: string;
  position: number;
  isPrivate?: boolean;
}

export interface AilaServer {
  id: string;
  name: string;
  description?: string;
  iconUrl?: string;
  bannerUrl?: string;
  ownerId: string;
  memberIds: string[];
  roleIds: string[];
  inviteCode: string;
  createdAt: number;
}

export interface ServerMember {
  uid: string;
  serverId: string;
  roleIds: string[];
  nickname?: string;
  joinedAt: number;
}

export interface FriendRequest {
  id: string;
  fromUid: string;
  toUid: string;
  status: "pending" | "accepted" | "declined";
  createdAt: number;
}

export type NotificationType =
  | "mention"
  | "message"
  | "friend_request"
  | "server_invite"
  | "meeting_reminder";

export interface AilaNotification {
  id: string;
  uid: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  link?: string;
  createdAt: number;
}

export type MeetingKind = "meeting" | "community_event" | "top_secret";

export interface Meeting {
  id: string;
  title: string;
  serverId?: string;
  kind: MeetingKind;
  hostUid: string;
  participantUids: string[];
  livekitRoomName: string;
  scheduledFor?: number;
  startedAt?: number;
  endedAt?: number;
  summary?: string;
  notes?: string[];
  tasks?: { text: string; done: boolean }[];
  createdAt: number;
}

export type AiHistoryScope = "server" | "dm" | "meeting";

export interface AiHistoryEntry {
  id: string;
  uid: string;
  scope: AiHistoryScope;
  scopeId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

export const DEFAULT_ROLE_PERMISSIONS: Record<RoleName, RolePermissions> = {
  owner: {
    manageServer: true,
    createChannels: true,
    deleteMessages: true,
    manageMembers: true,
    accessPrivateRooms: true,
  },
  administrator: {
    manageServer: true,
    createChannels: true,
    deleteMessages: true,
    manageMembers: true,
    accessPrivateRooms: true,
  },
  moderator: {
    manageServer: false,
    createChannels: false,
    deleteMessages: true,
    manageMembers: true,
    accessPrivateRooms: false,
  },
  member: {
    manageServer: false,
    createChannels: false,
    deleteMessages: false,
    manageMembers: false,
    accessPrivateRooms: false,
  },
  guest: {
    manageServer: false,
    createChannels: false,
    deleteMessages: false,
    manageMembers: false,
    accessPrivateRooms: false,
  },
};

export const ROLE_COLORS: Record<RoleName, string> = {
  owner: "#f5a524",
  administrator: "#f04868",
  moderator: "#22c3a6",
  member: "#8b8d98",
  guest: "#5c5e6b",
};

export const ROLE_LABELS: Record<RoleName, string> = {
  owner: "Owner",
  administrator: "Administrator",
  moderator: "Moderator",
  member: "Member",
  guest: "Guest",
};
