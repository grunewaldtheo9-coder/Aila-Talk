import { LogoWithName } from "@/components/ui/Logo";
import { AuthProvider } from "@/contexts/AuthContext";

export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-aila-bg bg-aila-gradient px-4">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_0%,rgba(88,101,242,0.12),transparent_60%)]" />
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 flex justify-center">
            <LogoWithName />
          </div>
          <div className="rounded-2xl border border-aila-border bg-aila-surface/80 p-8 shadow-card backdrop-blur">
            {children}
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}
