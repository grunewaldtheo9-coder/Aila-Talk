import Link from "next/link";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-aila-border bg-aila-panel p-8 shadow-glow">
      <Link href="/" className="mb-6 flex items-center justify-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-aila-gradient font-bold text-white">
          A
        </div>
        <span className="text-lg font-semibold">Aila Talk</span>
      </Link>
      <h1 className="text-center text-xl font-semibold">{title}</h1>
      {subtitle && <p className="mt-1 text-center text-sm text-aila-muted">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="mb-1.5 block text-xs font-medium text-aila-muted">{children}</label>;
}

export const inputClass =
  "w-full rounded-lg border border-aila-border bg-aila-bg px-3.5 py-2.5 text-sm text-aila-text placeholder:text-aila-muted/60 outline-none transition focus:border-aila-primary focus:ring-1 focus:ring-aila-primary";

export const primaryButtonClass =
  "w-full rounded-lg bg-aila-gradient px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

export function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="mb-4 rounded-lg border border-aila-danger/30 bg-aila-danger/10 px-3.5 py-2.5 text-sm text-aila-danger">
      {message}
    </div>
  );
}
