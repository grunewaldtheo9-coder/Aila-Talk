import { NotificationsDropdown } from "@/components/notifications/NotificationsDropdown";

export function TopBar({
  icon,
  title,
  subtitle,
  right,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-aila-border/60 px-4">
      <span className="text-aila-muted">{icon}</span>
      <span className="text-sm font-semibold">{title}</span>
      {subtitle && (
        <>
          <span className="mx-1 h-4 w-px bg-aila-border" />
          <span className="truncate text-xs text-aila-muted">{subtitle}</span>
        </>
      )}
      <div className="ml-auto flex items-center gap-1">
        {right}
        <NotificationsDropdown />
      </div>
    </div>
  );
}
