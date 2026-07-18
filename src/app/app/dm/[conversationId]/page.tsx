"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useMemberProfiles } from "@/hooks/useMemberProfiles";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { AilaAssistantPanel } from "@/components/ai/AilaAssistantPanel";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Avatar } from "@/components/ui/Avatar";

export default function DMConversationPage() {
  const params = useParams<{ conversationId: string }>();
  const { user } = useAuth();
  const profiles = useMemberProfiles([params.conversationId]);
  const otherProfile = profiles[params.conversationId];
  const [aiOpen, setAiOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="flex min-w-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center justify-between border-b border-aila-border px-4">
          <div className="flex items-center gap-2">
            <Avatar
              name={otherProfile?.displayName ?? "User"}
              src={otherProfile?.avatarUrl}
              status={otherProfile?.status}
              size={28}
            />
            <span className="font-semibold text-white">{otherProfile?.displayName ?? "Direct Message"}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setAiOpen((v) => !v)}
              className={`rounded-md p-2 hover:bg-aila-surface3 ${aiOpen ? "text-aila-primary" : "text-aila-muted hover:text-white"}`}
              title="Aila AI"
            >
              <Sparkles className="h-5 w-5" />
            </button>
            <NotificationBell />
          </div>
        </div>
        <div className="min-h-0 flex-1">
          <ChatWindow mode="dm" memberIds={[user.uid, params.conversationId]} />
        </div>
      </div>
      {aiOpen && <AilaAssistantPanel context="dm" onClose={() => setAiOpen(false)} />}
    </div>
  );
}
