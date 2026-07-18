"use client";

import { useEffect, useRef } from "react";
import { Circle, LogOut, Minus, MoonStar } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { setUserStatus } from "@/lib/firebase/firestore";
import { logout } from "@/lib/firebase/auth";
import type { UserProfile } from "@/types";

const STATUS_OPTIONS: { value: UserProfile["status"]; label: string; icon: React.ElementType; color: string }[] = [
  { value: "online", label: "Online", icon: Circle, color: "text-aila-success" },
  { value: "idle", label: "Idle", icon: MoonStar, color: "text-aila-warning" },
  { value: "dnd", label: "Do Not Disturb", icon: Minus, color: "text-aila-danger" },
  { value: "offline", label: "Invisible", icon: Circle, color: "text-aila-muted" },
];

export function StatusMenu({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  async function handleStatus(status: UserProfile["status"]) {
    if (user) await setUserStatus(user.uid, status);
    onClose();
  }

  async function handleSignOut() {
    await logout();
    router.push("/login");
  }

  return (
    <div
      ref={ref}
      className="absolute bottom-full left-2 mb-2 w-56 rounded-lg border border-aila-border bg-aila-surface3 p-1.5 shadow-card animate-slide-up"
    >
      {STATUS_OPTIONS.map(({ value, label, icon: Icon, color }) => (
        <button
          key={value}
          onClick={() => handleStatus(value)}
          className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-aila-text hover:bg-aila-surface2"
        >
          <Icon className={`h-3.5 w-3.5 ${color}`} fill="currentColor" />
          {label}
        </button>
      ))}
      <div className="my-1 h-px bg-aila-border" />
      <button
        onClick={handleSignOut}
        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-aila-danger hover:bg-aila-surface2"
      >
        <LogOut className="h-3.5 w-3.5" /> Sign out
      </button>
    </div>
  );
}
