import clsx from "clsx";

export function Logo({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <div
      className={clsx(
        "flex items-center justify-center rounded-2xl bg-gradient-to-br from-aila-primary to-aila-accent font-bold text-white shadow-glow",
        className
      )}
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      A
    </div>
  );
}

export function LogoWithName({ className }: { className?: string }) {
  return (
    <div className={clsx("flex items-center gap-3", className)}>
      <Logo />
      <div className="flex flex-col leading-tight">
        <span className="text-lg font-extrabold tracking-tight text-white">Aila Talk</span>
        <span className="text-[11px] font-medium text-aila-muted">Aila Company Solutions</span>
      </div>
    </div>
  );
}
