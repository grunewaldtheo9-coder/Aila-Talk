import type { Role, RolePermissions } from "@/types";

export function combinedPermissions(roles: Role[], roleIds: string[]): RolePermissions {
  const memberRoles = roles.filter((r) => roleIds.includes(r.id));
  return {
    manageServer: memberRoles.some((r) => r.permissions.manageServer),
    createChannels: memberRoles.some((r) => r.permissions.createChannels),
    deleteMessages: memberRoles.some((r) => r.permissions.deleteMessages),
    manageMembers: memberRoles.some((r) => r.permissions.manageMembers),
    accessPrivateRooms: memberRoles.some((r) => r.permissions.accessPrivateRooms),
  };
}

export function highestRole(roles: Role[], roleIds: string[]): Role | undefined {
  return roles
    .filter((r) => roleIds.includes(r.id))
    .sort((a, b) => a.position - b.position)[0];
}
