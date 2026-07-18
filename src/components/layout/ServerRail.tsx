"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Compass, MessageCircle, Plus, Settings, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useUserServers } from "@/hooks/useUserServers";
import { CreateServerModal } from "@/components/servers/CreateServerModal";
import clsx from "clsx";

function RailButton({
  active,
  href,
  onClick,
  label,
  children,
  variant = "default",
}: {
  active?: boolean;
  href?: string;
  onClick?: () => void;
  label: string;
  children: React.ReactNode;
  variant?: "default" | "primary" | "server";
}) {
  const shape = active ? "rounded-2xl" : "rounded-3xl hover:rounded-2xl";
  const bg =
    variant === "primary"
      ? "bg-aila-gradient text-white"
      : active
      ? "bg-aila-primary text-white"
      : "bg-aila-panel text-aila-text hover:bg-aila-primary hover:text-white";

  const content = (
    <div
      className={clsx(
        "group relative flex h-12 w-12 items-center justify-center transition-all duration-150",
        shape,
        bg
      )}
    >
      {children}
      <span className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-md bg-black px-2.5 py-1.5 text-xs font-medium text-white group-hover:block">
        {label}
      </span>
      {active && <span className="absolute -left-3 h-8 w-1 rounded-r-full bg-white" />}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="relative flex justify-center">
        {content}
      </Link>
    );
  }
  return (
    <button onClick={onClick} className="relative flex justify-center">
      {content}
    </button>
  );
}

export function ServerRail() {
  const { profile } = useAuth();
  const pathname = usePathname();
  const servers = useUserServers(profile?.serverIds);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <nav className="flex h-full w-[72px] shrink-0 flex-col items-center gap-2 overflow-y-auto bg-aila-rail py-3">
        <RailButton active={pathname === "/app"} href="/app" label="Direct Messages">
          <MessageCircle size={22} />
        </RailButton>

        <div className="my-1 h-px w-8 bg-aila-border" />

        {servers.map((server) => (
          <RailButton
            key={server.id}
            active={pathname.startsWith(`/app/servers/${server.id}`)}
            href={`/app/servers/${server.id}`}
            label={server.name}
            variant="server"
          >
            {server.iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={server.iconUrl} alt={server.name} className="h-full w-full rounded-[inherit] object-cover" />
            ) : (
              <span className="text-sm font-semibold">
                {server.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
          </RailButton>
        ))}

        <RailButton onClick={() => setModalOpen(true)} label="Add a server">
          <Plus size={22} />
        </RailButton>

        <RailButton active={pathname === "/app/discover"} href="/app/discover" label="Discover">
          <Compass size={20} />
        </RailButton>

        <div className="mt-auto flex flex-col items-center gap-2">
          <RailButton active={pathname === "/app/ai"} href="/app/ai" label="Aila AI" variant="primary">
            <Sparkles size={20} />
          </RailButton>
          <RailButton active={pathname === "/app/security"} href="/app/security" label="Security dashboard">
            <ShieldCheck size={20} />
          </RailButton>
          <RailButton active={pathname === "/app/settings"} href="/app/settings" label="Settings">
            <Settings size={20} />
          </RailButton>
        </div>
      </nav>

      <CreateServerModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
