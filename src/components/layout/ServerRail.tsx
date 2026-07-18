"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { Compass, MessageCircle, Plus, Video } from "lucide-react";
import clsx from "clsx";
import { useServerContext } from "@/contexts/ServerContext";
import { CreateServerModal } from "@/components/servers/CreateServerModal";

function RailButton({
  href,
  active,
  label,
  children,
  variant = "default",
}: {
  href: string;
  active: boolean;
  label: string;
  children: React.ReactNode;
  variant?: "default" | "primary";
}) {
  return (
    <Link href={href} className="group relative flex w-full justify-center">
      <span
        className={clsx(
          "absolute left-0 h-2 w-1 rounded-r-full bg-white transition-all",
          active ? "h-10" : "h-0 group-hover:h-5"
        )}
      />
      <div
        title={label}
        className={clsx(
          "flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-200",
          active
            ? "rounded-xl bg-aila-primary text-white"
            : variant === "primary"
              ? "bg-aila-surface3 text-aila-success hover:rounded-xl hover:bg-aila-success hover:text-white"
              : "bg-aila-surface3 text-aila-text hover:rounded-xl hover:bg-aila-primary hover:text-white"
        )}
      >
        {children}
      </div>
    </Link>
  );
}

export function ServerRail() {
  const { servers } = useServerContext();
  const pathname = usePathname();
  const params = useParams<{ serverId?: string }>();
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <div className="scrollbar-thin flex h-full w-[72px] flex-col items-center gap-2 overflow-y-auto bg-aila-bg py-3">
        <RailButton href="/app" active={pathname === "/app"} label="Home">
          <Compass className="h-6 w-6" />
        </RailButton>
        <RailButton href="/app/dm" active={pathname.startsWith("/app/dm")} label="Direct Messages">
          <MessageCircle className="h-6 w-6" />
        </RailButton>
        <RailButton href="/app/meetings" active={pathname.startsWith("/app/meetings")} label="Meetings">
          <Video className="h-6 w-6" />
        </RailButton>

        <div className="my-1 h-px w-8 bg-aila-border" />

        {servers.map((server) => (
          <RailButton
            key={server.id}
            href={`/app/servers/${server.id}`}
            active={params?.serverId === server.id}
            label={server.name}
          >
            <span className="text-sm font-bold">
              {server.name
                .split(/\s+/)
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </span>
          </RailButton>
        ))}

        <button
          onClick={() => setCreateOpen(true)}
          title="Add a server"
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-aila-surface3 text-aila-success transition-all duration-200 hover:rounded-xl hover:bg-aila-success hover:text-white"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>

      {createOpen && <CreateServerModal onClose={() => setCreateOpen(false)} />}
    </>
  );
}
