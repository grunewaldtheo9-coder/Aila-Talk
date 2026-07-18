export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-aila-radial" />
      <div className="relative z-10 w-full max-w-md animate-slide-up">{children}</div>
    </main>
  );
}
