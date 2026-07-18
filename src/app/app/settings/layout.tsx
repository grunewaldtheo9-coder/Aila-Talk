"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck, User } from "lucide-react";
import clsx from "clsx";
import { logout } from "@/lib/firebase/auth";

const NAV = [
  { href: "/app/settings/profile", label: "My Profile", icon: User },
  { href: "/app/settings/privacy", label: "Privacy", icon: Lock },
  { href: "/app/settings/security", label: "Security", icon: ShieldCheck },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    await logout();
    router.push("/login");
  }

  return (
    <div className="flex min-w-0 flex-1">
      <div className="w-64 border-r border-aila-border bg-aila-surface p-4">
        <Link
          href="/app"
          className="mb-4 flex items-center gap-1.5 text-sm text-aila-muted hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Aila Talk
        </Link>
        <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wide text-aila-muted">
          User Settings
        </p>
        <nav className="space-y-0.5">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm",
                pathname === href
                  ? "bg-aila-surface3 text-white"
                  : "text-aila-muted hover:bg-aila-surface2 hover:text-aila-text"
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="my-3 h-px bg-aila-border" />
        <button
          onClick={handleSignOut}
          className="w-full rounded-md px-3 py-2 text-left text-sm text-aila-danger hover:bg-aila-danger/10"
        >
          Sign out
        </button>
      </div>
      <div className="scrollbar-thin flex-1 overflow-y-auto p-8">
        <div className="mx-auto max-w-2xl">{children}</div>
      </div>
    </div>
  );
}
