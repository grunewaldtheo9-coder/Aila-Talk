import clsx from "clsx";
import type { PresenceStatus } from "@/types";

const STATUS_COLOR: Record<PresenceStatus, string> = {
  online: "bg-aila-online",
  idle: "bg-aila-idle",
  dnd: "bg-aila-dnd",
  offline: "bg-aila-offline",
};

export function Avatar({
  src,
  alt,
  size = 36,
  status,
  className,
}: {
  src: string;
  alt: string;
  size?: number;
  status?: PresenceStatus;
  className?: string;
}) {
  return (
    <div className={clsx("relative shrink-0", className)} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={size}
        height={size}
        className="h-full w-full rounded-full object-cover bg-aila-hover"
      />
      {status && (
        <span
          className={clsx(
            "absolute bottom-0 right-0 rounded-full border-2 border-aila-panel",
            STATUS_COLOR[status]
          )}
          style={{ width: size * 0.32, height: size * 0.32 }}
        />
      )}
    </div>
  );
}
