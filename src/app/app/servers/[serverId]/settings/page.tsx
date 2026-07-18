"use client";

import { useState } from "react";
import { Settings, ShieldCheck, Users } from "lucide-react";
import { doc, updateDoc } from "firebase/firestore";
import { TopBar } from "@/components/layout/TopBar";
import { useServerData } from "@/hooks/useServerData";
import { useUsersProfiles } from "@/hooks/useUsersProfiles";
import { Avatar } from "@/components/ui/Avatar";
import { rolesCol } from "@/lib/firestore/collections";
import { updateMemberRoles, kickMember } from "@/lib/firestore/servers";
import { highestRole } from "@/lib/permissions";
import type { RolePermissions } from "@/types";
import clsx from "clsx";

const PERMISSION_LABELS: { key: keyof RolePermissions; label: string }[] = [
  { key: "manageServer", label: "Manage server" },
  { key: "createChannels", label: "Create channels" },
  { key: "deleteMessages", label: "Delete messages" },
  { key: "manageMembers", label: "Manage members" },
  { key: "accessPrivateRooms", label: "Access private rooms" },
];

export default function ServerSettingsPage({ params }: { params: { serverId: string } }) {
  const { server, roles, members } = useServerData(params.serverId);
  const profiles = useUsersProfiles(members.map((m) => m.uid));
  const [tab, setTab] = useState<"members" | "roles">("members");

  if (!server) return null;

  async function togglePermission(roleId: string, key: keyof RolePermissions, current: boolean) {
    await updateDoc(doc(rolesCol(params.serverId), roleId), {
      [`permissions.${key}`]: !current,
    });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar icon={<Settings size={18} />} title={`${server.name} — Settings`} />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex gap-2 rounded-lg border border-aila-border bg-aila-panel p-1">
            <button
              onClick={() => setTab("members")}
              className={clsx(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition",
                tab === "members" ? "bg-aila-primary text-white" : "text-aila-muted"
              )}
            >
              <Users size={15} /> Members ({members.length})
            </button>
            <button
              onClick={() => setTab("roles")}
              className={clsx(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition",
                tab === "roles" ? "bg-aila-primary text-white" : "text-aila-muted"
              )}
            >
              <ShieldCheck size={15} /> Roles
            </button>
          </div>

          {tab === "members" && (
            <div className="space-y-2">
              {members.map((m) => {
                const p = profiles[m.uid];
                const current = highestRole(roles, m.roleIds);
                if (!p) return null;
                return (
                  <div
                    key={m.uid}
                    className="flex items-center justify-between rounded-lg border border-aila-border bg-aila-panel px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={p.avatarUrl} alt={p.displayName} size={34} status={p.status} />
                      <div>
                        <p className="text-sm font-medium">{p.displayName}</p>
                        <p className="text-xs text-aila-muted">@{p.username}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={current?.id ?? ""}
                        onChange={(e) => updateMemberRoles(params.serverId, m.uid, [e.target.value])}
                        disabled={m.uid === server.ownerId}
                        className="rounded-lg border border-aila-border bg-aila-bg px-2.5 py-1.5 text-xs text-aila-text outline-none disabled:opacity-50"
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                      {m.uid !== server.ownerId && (
                        <button
                          onClick={() => kickMember(params.serverId, m.uid)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-aila-danger transition hover:bg-aila-danger/10"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "roles" && (
            <div className="space-y-3">
              {roles.map((role) => (
                <div key={role.id} className="rounded-lg border border-aila-border bg-aila-panel p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: role.color }} />
                    <span className="text-sm font-semibold">{role.label}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PERMISSION_LABELS.map(({ key, label }) => (
                      <label key={key} className="flex items-center gap-2 text-xs text-aila-muted">
                        <input
                          type="checkbox"
                          checked={role.permissions[key]}
                          disabled={role.name === "owner"}
                          onChange={() => togglePermission(role.id, key, role.permissions[key])}
                          className="h-3.5 w-3.5 rounded border-aila-border bg-aila-bg accent-aila-primary"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
