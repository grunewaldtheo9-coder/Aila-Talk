"use client";

import { useState } from "react";
import { Hash, Mic, Settings, ShieldAlert, Sparkles, Users, Video } from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ServerSettingsModal } from "@/components/servers/ServerSettingsModal";
import { useServerContext } from "@/contexts/ServerContext";
import { useMemberProfiles } from "@/hooks/useMemberProfiles";
import { hasPermission } from "@/lib/permissions";
import type { ServerChannel } from "@/types";

const CHANNEL_ICON: Record<ServerChannel["type"], React.ElementType> = {
  text: Hash,
  voice: Mic,
  video: Video,
  "top-secret": ShieldAlert,
};

interface ChannelHeaderProps {
  channel?: ServerChannel;
  title?: string;
  onToggleMembers?: () => void;
  onToggleAi: () => void;
  aiOpen: boolean;
}

export function ChannelHeader({ channel, title, onToggleMembers, onToggleAi, aiOpen }: ChannelHeaderProps) {
  const { currentServer, members, myRoles } = useServerContext();
  const profiles = useMemberProfiles(members.map((m) => m.uid));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const Icon = channel ? CHANNEL_ICON[channel.type] : Hash;

  return (
    <div className="flex h-14 items-center justify-between border-b border-aila-border px-4 shadow-sm">
      <div className="flex items-center gap-2 overflow-hidden">
        <Icon className="h-5 w-5 shrink-0 text-aila-muted" />
        <span className="truncate font-semibold text-white">{channel?.name ?? title}</span>
        {channel?.topic && (
          <>
            <div className="mx-2 h-5 w-px bg-aila-border" />
            <span className="truncate text-sm text-aila-muted">{channel.topic}</span>
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          onClick={onToggleAi}
          title="Aila AI"
          className={`rounded-md p-2 hover:bg-aila-surface3 ${aiOpen ? "text-aila-primary" : "text-aila-muted hover:text-white"}`}
        >
          <Sparkles className="h-5 w-5" />
        </button>
        {onToggleMembers && (
          <button
            onClick={onToggleMembers}
            title="Members"
            className="rounded-md p-2 text-aila-muted hover:bg-aila-surface3 hover:text-white lg:hidden"
          >
            <Users className="h-5 w-5" />
          </button>
        )}
        {currentServer && hasPermission(myRoles, "manageServer") && (
          <button
            onClick={() => setSettingsOpen(true)}
            title="Server settings"
            className="rounded-md p-2 text-aila-muted hover:bg-aila-surface3 hover:text-white"
          >
            <Settings className="h-5 w-5" />
          </button>
        )}
        <NotificationBell />
      </div>

      {settingsOpen && currentServer && (
        <ServerSettingsModal
          server={currentServer}
          members={members}
          profiles={profiles}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
