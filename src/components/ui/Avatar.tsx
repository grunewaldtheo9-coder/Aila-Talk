"use client";

import Image from "next/image";
import clsx from "clsx";
import type { UserProfile } from "@/types";

const STATUS_COLORS: Record<UserProfile["status"], string> = {
  online: "bg-aila-success",
  idle: "bg-aila-warning",
  dnd: "bg-aila-danger",
  offline: "bg-aila-muted",
};

interface AvatarProps {
  name: string;
  src?: string | null;
  status?: UserProfile["status"];
  size?: number;
  className?: string;
}

export function Avatar({ name, src, status, size = 40, className }: AvatarProps) {
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className={clsx("relative shrink-0", className)} style={{ width: size, height: size }}>
      {src ? (
        <Image
          src={src}
          alt={name}
          width={size}
          height={size}
          className="rounded-full object-cover"
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-aila-primary to-aila-accent font-semibold text-white"
          style={{ fontSize: size * 0.38 }}
        >
          {initials}
        </div>
      )}
      {status && (
        <span
          className={clsx(
            "absolute bottom-0 right-0 rounded-full border-2 border-aila-surface",
            STATUS_COLORS[status]
          )}
          style={{ width: size * 0.32, height: size * 0.32 }}
        />
      )}
    </div>
  );
}
