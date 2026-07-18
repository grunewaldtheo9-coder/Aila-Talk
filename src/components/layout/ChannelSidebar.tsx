"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronDown,
  Hash,
  Lock,
  Mic,
  Plus,
  Settings,
  ShieldAlert,
  UserPlus,
  Video,
} from "lucide-react";
import clsx from "clsx";
import { useServerContext } from "@/contexts/ServerContext";
import { hasPermission } from "@/lib/permissions";
import { InviteModal } from "@/components/servers/InviteModal";
import { CreateChannelModal } from "@/components/servers/CreateChannelModal";
import { UserPanel } from "@/components/layout/UserPanel";
import type { ServerChannel } from "@/types";

const CHANNEL_ICON: Record<ServerChannel["type"], React.ElementType> = {
  text: Hash,
  voice: Mic,
  video: Video,
  "top-secret": ShieldAlert,
};

export function ChannelSidebar() {
  const { currentServer, categories, channels, myRoles } = useServerContext();
  const params = useParams<{ channelId?: string }>();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [createChannelCategory, setCreateChannelCategory] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  if (!currentServer) return null;

  const canCreateChannels = hasPermission(myRoles, "createChannels");
  const canInvite = hasPermission(myRoles, "createInvites");

  function toggleCategory(id: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="flex h-full w-60 flex-col bg-aila-surface">
      <div className="flex items-center justify-between border-b border-aila-border px-4 py-3.5 shadow-sm">
        <h1 className="truncate font-bold text-white">{currentServer.name}</h1>
        {canInvite && (
          <button onClick={() => setInviteOpen(true)} title="Invite members">
            <UserPlus className="h-4 w-4 text-aila-muted hover:text-white" />
          </button>
        )}
      </div>

      <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-2 py-3">
        {categories.map((category) => {
          const categoryChannels = channels
            .filter((c) => c.categoryId === category.id)
            .sort((a, b) => a.position - b.position);
          const isCollapsed = collapsed.has(category.id);

          return (
            <div key={category.id}>
              <button
                onClick={() => toggleCategory(category.id)}
                className="group flex w-full items-center justify-between px-1 py-1 text-xs font-bold uppercase tracking-wide text-aila-muted hover:text-aila-text"
              >
                <span className="flex items-center gap-1">
                  <ChevronDown
                    className={clsx("h-3 w-3 transition-transform", isCollapsed && "-rotate-90")}
                  />
                  {category.restricted && <Lock className="h-3 w-3 text-aila-topsecret" />}
                  {category.name}
                </span>
                {canCreateChannels && (
                  <Plus
                    className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCreateChannelCategory(category.id);
                    }}
                  />
                )}
              </button>

              {!isCollapsed && (
                <div className="mt-0.5 space-y-0.5">
                  {categoryChannels.map((channel) => {
                    const Icon = CHANNEL_ICON[channel.type];
                    const active = params?.channelId === channel.id;
                    const restricted = channel.type === "top-secret" || channel.restricted;
                    return (
                      <Link
                        key={channel.id}
                        href={`/app/servers/${currentServer.id}/channels/${channel.id}`}
                        className={clsx(
                          "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition",
                          active
                            ? "bg-aila-surface3 text-white"
                            : "text-aila-muted hover:bg-aila-surface2 hover:text-aila-text",
                          restricted && "text-aila-topsecret/90"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{channel.name}</span>
                        {restricted && <Lock className="ml-auto h-3 w-3 shrink-0" />}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <UserPanel />

      {inviteOpen && <InviteModal server={currentServer} onClose={() => setInviteOpen(false)} />}
      {createChannelCategory && (
        <CreateChannelModal
          serverId={currentServer.id}
          categoryId={createChannelCategory}
          nextPosition={channels.filter((c) => c.categoryId === createChannelCategory).length}
          onClose={() => setCreateChannelCategory(null)}
        />
      )}
    </div>
  );
}
