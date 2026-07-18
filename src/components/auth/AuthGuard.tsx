"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { LogoWithName } from "@/components/ui/Logo";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (!loading && user && !user.emailVerified) router.replace("/verify-email");
  }, [loading, user, router]);

  if (loading || !user || !user.emailVerified) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-aila-bg">
        <LogoWithName />
        <Loader2 className="h-6 w-6 animate-spin text-aila-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
