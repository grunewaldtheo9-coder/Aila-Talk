"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { ServerRail } from "@/components/layout/ServerRail";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { firebaseUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !firebaseUser) {
      router.replace("/login");
    }
  }, [loading, firebaseUser, router]);

  if (loading || !firebaseUser) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-aila-bg">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-aila-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-aila-bg">
      <ServerRail />
      <div className="flex min-w-0 flex-1">{children}</div>
    </div>
  );
}
