import { MessageCircle } from "lucide-react";

export default function DMHomePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-aila-muted">
      <MessageCircle className="h-12 w-12" />
      <p className="max-w-xs text-sm">Select a friend on the left to start a private conversation.</p>
    </div>
  );
}
