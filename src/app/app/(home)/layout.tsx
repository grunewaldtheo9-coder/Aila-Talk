import { FriendsSidebar } from "@/components/layout/FriendsSidebar";

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1">
      <FriendsSidebar />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
