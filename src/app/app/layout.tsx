import { AuthGuard } from "@/components/auth/AuthGuard";
import { AuthProvider } from "@/contexts/AuthContext";
import { ServerProvider } from "@/contexts/ServerContext";
import { ServerRail } from "@/components/layout/ServerRail";

export const dynamic = "force-dynamic";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AuthGuard>
        <ServerProvider>
          <div className="flex h-screen w-screen overflow-hidden bg-aila-bg">
            <ServerRail />
            <div className="flex min-w-0 flex-1">{children}</div>
          </div>
        </ServerProvider>
      </AuthGuard>
    </AuthProvider>
  );
}
