import { MessageCircleHeart } from "lucide-react";

export default function AppHomePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-aila-primary/15 text-aila-primary">
        <MessageCircleHeart size={30} />
      </div>
      <h1 className="text-lg font-semibold">Welcome to Aila Talk</h1>
      <p className="max-w-sm text-sm text-aila-muted">
        Select a friend to start a conversation, or create a server to bring your community or team together.
      </p>
    </div>
  );
}
