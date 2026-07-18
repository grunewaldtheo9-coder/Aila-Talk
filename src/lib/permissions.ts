import { ROLE_ORDER, ROLE_PERMISSIONS, type Permission, type RoleName } from "@/types";

/** Returns the highest-ranked role in a member's role list (roles are cumulative). */
export function highestRole(roles: RoleName[]): RoleName {
  for (const role of ROLE_ORDER) {
    if (roles.includes(role)) return role;
  }
  return "guest";
}

export function hasPermission(roles: RoleName[], permission: Permission): boolean {
  return roles.some((role) => ROLE_PERMISSIONS[role]?.includes(permission));
}

export function canAccessChannel(
  roles: RoleName[],
  channelRestricted: boolean | undefined,
  allowedRoles: RoleName[] | undefined
): boolean {
  if (!channelRestricted) return true;
  if (!allowedRoles || allowedRoles.length === 0) {
    return hasPermission(roles, "accessPrivateRooms");
  }
  return roles.some((role) => allowedRoles.includes(role));
}

export function canAccessTopSecretRoom(
  roles: RoleName[],
  topSecretMemberIds: string[],
  uid: string
): boolean {
  return topSecretMemberIds.includes(uid) || hasPermission(roles, "accessPrivateRooms");
}

export function roleRank(role: RoleName): number {
  return ROLE_ORDER.indexOf(role);
}

/** Whether `actorRoles` may manage a target member holding `targetRoles`. */
export function canManageMember(actorRoles: RoleName[], targetRoles: RoleName[]): boolean {
  if (!hasPermission(actorRoles, "manageMembers")) return false;
  return roleRank(highestRole(actorRoles)) < roleRank(highestRole(targetRoles));
}

export const ROLE_LABELS: Record<RoleName, string> = {
  owner: "Owner",
  administrator: "Administrator",
  moderator: "Moderator",
  member: "Member",
  guest: "Guest",
};

export const ROLE_COLORS: Record<RoleName, string> = {
  owner: "#f0b232",
  administrator: "#f23f42",
  moderator: "#8b5cf6",
  member: "#5865f2",
  guest: "#96a0b8",
};
