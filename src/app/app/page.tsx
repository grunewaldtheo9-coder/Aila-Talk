"use client";

import { useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useServerContext } from "@/contexts/ServerContext";
import { Button } from "@/components/ui/Button";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { CreateServerModal } from "@/components/servers/CreateServerModal";
import { FriendsPanel } from "@/components/friends/FriendsPanel";
import { AilaAssistantPanel } from "@/components/ai/AilaAssistantPanel";

export default function AppHomePage() {
  const { profile } = useAuth();
  const { servers } = useServerContext();
  const [createOpen, setCreateOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <div className="flex min-w-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center justify-between border-b border-aila-border px-6">
          <h1 className="font-semibold text-white">Welcome back, {profile?.displayName}</h1>
          <div className="flex items-center gap-2">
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

        <div className="scrollbar-thin flex-1 overflow-y-auto p-6">
          {servers.length === 0 && (
            <div className="mb-8 rounded-2xl border border-aila-border bg-aila-surface p-8 text-center">
              <h2 className="text-xl font-bold text-white">You&apos;re not in any servers yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-aila-muted">
                Create the Aila Company Server, spin up a community, or join one with an invite code.
              </p>
              <Button onClick={() => setCreateOpen(true)} className="mx-auto mt-5">
                <Plus className="h-4 w-4" /> Create or join a server
              </Button>
            </div>
          )}

          <FriendsPanel />
        </div>
      </div>

      {aiOpen && <AilaAssistantPanel context="dm" onClose={() => setAiOpen(false)} />}
      {createOpen && <CreateServerModal onClose={() => setCreateOpen(false)} />}
    </div>
  );
}
