"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { ROLE_COLORS, ROLE_LABELS } from "@/lib/permissions";
import { Avatar } from "@/components/ui/Avatar";
import { updateMemberRoles } from "@/lib/firebase/firestore";
import { ROLE_ORDER, type AilaServer, type RoleName, type ServerMember, type UserProfile } from "@/types";

interface ServerSettingsModalProps {
  server: AilaServer;
  members: ServerMember[];
  profiles: Record<string, UserProfile>;
  onClose: () => void;
}

export function ServerSettingsModal({ server, members, profiles, onClose }: ServerSettingsModalProps) {
  const [savingUid, setSavingUid] = useState<string | null>(null);

  async function handleRoleChange(uid: string, role: RoleName) {
    setSavingUid(uid);
    try {
      await updateMemberRoles(server.id, uid, [role]);
    } finally {
      setSavingUid(null);
    }
  }

  return (
    <Modal title={`${server.name} — Members & Roles`} onClose={onClose} maxWidth="max-w-lg">
      <div className="scrollbar-thin max-h-[60vh] space-y-2 overflow-y-auto">
        {members.map((member) => {
          const profile = profiles[member.uid];
          const role = member.roles?.[0] ?? "member";
          return (
            <div
              key={member.uid}
              className="flex items-center justify-between rounded-lg border border-aila-border px-3 py-2"
            >
              <div className="flex items-center gap-3">
                <Avatar
                  name={profile?.displayName ?? member.uid}
                  src={profile?.avatarUrl}
                  status={profile?.status}
                  size={32}
                />
                <div>
                  <p className="text-sm font-medium text-aila-text">
                    {profile?.displayName ?? member.uid}
                  </p>
                  <p className="text-xs" style={{ color: ROLE_COLORS[role] }}>
                    {ROLE_LABELS[role]}
                  </p>
                </div>
              </div>
              <select
                value={role}
                disabled={savingUid === member.uid || member.uid === server.ownerId}
                onChange={(e) => handleRoleChange(member.uid, e.target.value as RoleName)}
                className="rounded-md border border-aila-border bg-aila-surface2 px-2 py-1 text-xs text-aila-text disabled:opacity-50"
              >
                {ROLE_ORDER.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
