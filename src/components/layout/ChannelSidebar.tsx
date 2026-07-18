"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  Hash,
  Lock,
  Mic,
  Plus,
  Settings,
  UserPlus,
  Video,
} from "lucide-react";
import clsx from "clsx";
import { useAuth } from "@/lib/auth/AuthContext";
import { useServerData } from "@/hooks/useServerData";
import { combinedPermissions } from "@/lib/permissions";
import { CreateChannelModal } from "@/components/servers/CreateChannelModal";
import { InviteModal } from "@/components/servers/InviteModal";
import type { AilaChannel } from "@/types";

function channelIcon(channel: AilaChannel) {
  if (channel.isTopSecret) return <Lock size={16} className="text-aila-warning" />;
  if (channel.type === "voice") return <Mic size={16} />;
  if (channel.type === "video") return <Video size={16} />;
  return <Hash size={16} />;
}

export function ChannelSidebar({ serverId }: { serverId: string }) {
  const { profile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const { server, categories, channels, roles, members } = useServerData(serverId);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [channelModal, setChannelModal] = useState<{ categoryId: string } | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  const myMember = members.find((m) => m.uid === profile?.uid);
  const perms = combinedPermissions(roles, myMember?.roleIds ?? []);

  if (!server) {
    return <div className="w-60 shrink-0 bg-aila-sidebar" />;
  }

  return (
    <div className="flex w-60 shrink-0 flex-col bg-aila-sidebar">
      <button
        onClick={() => setInviteOpen(true)}
        className="flex h-12 shrink-0 items-center justify-between border-b border-aila-border/60 px-4 text-left transition hover:bg-aila-hover"
      >
        <span className="truncate text-sm font-semibold">{server.name}</span>
        <UserPlus size={16} className="text-aila-muted" />
      </button>

      <div className="flex-1 overflow-y-auto px-2 py-3">
        {categories.map((category) => {
          const categoryChannels = channels
            .filter((c) => c.categoryId === category.id)
            .filter((c) => {
              if (!c.isPrivate && !c.isTopSecret) return true;
              return perms.accessPrivateRooms;
            });
          if (categoryChannels.length === 0) return null;
          const isCollapsed = collapsed[category.id];

          return (
            <div key={category.id} className="mb-1">
              <button
                onClick={() => setCollapsed((s) => ({ ...s, [category.id]: !s[category.id] }))}
                className="group flex w-full items-center gap-1 px-1 py-1.5 text-xs font-semibold uppercase tracking-wide text-aila-muted hover:text-aila-text"
              >
                <ChevronDown size={12} className={clsx("transition-transform", isCollapsed && "-rotate-90")} />
                <span className="flex-1 text-left">{category.name}</span>
                {perms.createChannels && (
                  <Plus
                    size={14}
                    className="opacity-0 group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setChannelModal({ categoryId: category.id });
                    }}
                  />
                )}
              </button>

              {!isCollapsed &&
                categoryChannels.map((channel) => {
                  const href =
                    channel.type === "text"
                      ? `/app/servers/${serverId}/channels/${channel.id}`
                      : `/app/servers/${serverId}/voice/${channel.id}`;
                  const active = pathname === href;
                  return (
                    <Link
                      key={channel.id}
                      href={href}
                      className={clsx(
                        "mb-0.5 flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition",
                        active
                          ? "bg-aila-hover text-aila-text"
                          : "text-aila-muted hover:bg-aila-hover/60 hover:text-aila-text"
                      )}
                    >
                      {channelIcon(channel)}
                      <span className="truncate">{channel.name}</span>
                    </Link>
                  );
                })}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 border-t border-aila-border/60 p-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-aila-hover text-xs font-semibold">
          {profile?.displayName?.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">{profile?.displayName}</p>
          <p className="truncate text-[11px] text-aila-muted">@{profile?.username}</p>
        </div>
        {perms.manageServer && (
          <button
            onClick={() => router.push(`/app/servers/${serverId}/settings`)}
            className="rounded-md p-1.5 text-aila-muted hover:bg-aila-hover hover:text-aila-text"
          >
            <Settings size={16} />
          </button>
        )}
      </div>

      {channelModal && (
        <CreateChannelModal
          serverId={serverId}
          categoryId={channelModal.categoryId}
          open
          onClose={() => setChannelModal(null)}
        />
      )}
      <InviteModal server={server} open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </div>
  );
}
