"use client";

import { useUsersProfiles } from "@/hooks/useUsersProfiles";
import { highestRole } from "@/lib/permissions";
import { Avatar } from "@/components/ui/Avatar";
import type { Role, ServerMember } from "@/types";

export function MemberList({ members, roles }: { members: ServerMember[]; roles: Role[] }) {
  const profiles = useUsersProfiles(members.map((m) => m.uid));

  const grouped = roles
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((role) => ({
      role,
      members: members.filter((m) => highestRole(roles, m.roleIds)?.id === role.id),
    }))
    .filter((g) => g.members.length > 0);

  return (
    <div className="hidden w-60 shrink-0 flex-col overflow-y-auto bg-aila-sidebar px-3 py-4 lg:flex">
      {grouped.map(({ role, members: roleMembers }) => (
        <div key={role.id} className="mb-4">
          <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-aila-muted">
            {role.label} — {roleMembers.length}
          </p>
          {roleMembers.map((m) => {
            const profile = profiles[m.uid];
            if (!profile) return null;
            return (
              <div key={m.uid} className="flex items-center gap-2.5 rounded-md px-1.5 py-1.5 hover:bg-aila-hover">
                <Avatar src={profile.avatarUrl} alt={profile.displayName} size={30} status={profile.status} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium" style={{ color: role.color }}>
                    {m.nickname ?? profile.displayName}
                  </p>
                  {profile.customStatus && (
                    <p className="truncate text-[11px] text-aila-muted">{profile.customStatus}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
