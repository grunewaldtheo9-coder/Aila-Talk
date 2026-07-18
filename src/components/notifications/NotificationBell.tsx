"use client";

import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { watchNotifications, markNotificationRead } from "@/lib/firebase/firestore";
import type { AilaNotification } from "@/types";

export function NotificationBell() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AilaNotification[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    return watchNotifications(user.uid, setNotifications);
  }, [user]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-md p-2 text-aila-muted hover:bg-aila-surface3 hover:text-white"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-aila-danger px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 rounded-lg border border-aila-border bg-aila-surface3 shadow-card animate-slide-up">
          <div className="border-b border-aila-border px-4 py-3">
            <p className="text-sm font-semibold text-white">Notifications</p>
          </div>
          <div className="scrollbar-thin max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-aila-muted">You&apos;re all caught up.</p>
            ) : (
              notifications.map((notification) => (
                <Link
                  key={notification.id}
                  href={notification.link ?? "#"}
                  onClick={() => markNotificationRead(notification.id)}
                  className={`block border-b border-aila-border/50 px-4 py-3 hover:bg-aila-surface2 ${
                    notification.read ? "opacity-60" : ""
                  }`}
                >
                  <p className="text-sm font-medium text-aila-text">{notification.title}</p>
                  <p className="mt-0.5 text-xs text-aila-muted">{notification.body}</p>
                  <p className="mt-1 text-[11px] text-aila-muted/70">
                    {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
