"use client";

import { useServerContext } from "@/contexts/ServerContext";
import { useMemberProfiles } from "@/hooks/useMemberProfiles";
import { ROLE_COLORS, ROLE_LABELS, highestRole } from "@/lib/permissions";
import { Avatar } from "@/components/ui/Avatar";
import { ROLE_ORDER } from "@/types";

export function MembersSidebar() {
  const { members } = useServerContext();
  const profiles = useMemberProfiles(members.map((m) => m.uid));

  const grouped = ROLE_ORDER.map((role) => ({
    role,
    members: members.filter((m) => highestRole(m.roles ?? ["member"]) === role),
  })).filter((group) => group.members.length > 0);

  return (
    <div className="scrollbar-thin hidden w-60 flex-col gap-4 overflow-y-auto bg-aila-surface px-3 py-4 lg:flex">
      {grouped.map(({ role, members: roleMembers }) => (
        <div key={role}>
          <p
            className="mb-1 px-1 text-xs font-bold uppercase tracking-wide"
            style={{ color: ROLE_COLORS[role] }}
          >
            {ROLE_LABELS[role]} — {roleMembers.length}
          </p>
          <div className="space-y-0.5">
            {roleMembers.map((member) => {
              const profile = profiles[member.uid];
              return (
                <div
                  key={member.uid}
                  className="flex items-center gap-2 rounded-md px-1.5 py-1.5 hover:bg-aila-surface2"
                >
                  <Avatar
                    name={profile?.displayName ?? member.uid}
                    src={profile?.avatarUrl}
                    status={profile?.status ?? "offline"}
                    size={28}
                  />
                  <span className="truncate text-sm text-aila-text">
                    {member.nickname || profile?.displayName || "Unknown member"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
