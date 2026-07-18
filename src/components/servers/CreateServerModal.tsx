"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Sparkles, Users } from "lucide-react";
import clsx from "clsx";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";
import { createServer, joinServerByInvite } from "@/lib/firebase/firestore";
import { seedAilaCommunityServer, seedAilaCompanyServer } from "@/lib/seed/defaultServer";

type Template = "blank" | "company" | "community";

export function CreateServerModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"create" | "join">("create");
  const [template, setTemplate] = useState<Template>("company");
  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      let serverId: string;
      if (template === "company") {
        serverId = await seedAilaCompanyServer(user.uid);
      } else if (template === "community") {
        serverId = await seedAilaCommunityServer(user.uid);
      } else {
        serverId = await createServer(name || "New Server", user.uid);
      }
      onClose();
      router.push(`/app/servers/${serverId}`);
    } catch {
      setError("Couldn't create the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const serverId = await joinServerByInvite(inviteCode.trim(), user.uid);
      onClose();
      router.push(`/app/servers/${serverId}`);
    } catch {
      setError("Invalid or expired invite code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title={mode === "create" ? "Create a server" : "Join a server"} onClose={onClose}>
      <div className="mb-5 flex gap-2 rounded-lg bg-aila-surface2 p-1">
        <button
          onClick={() => setMode("create")}
          className={clsx(
            "flex-1 rounded-md py-1.5 text-sm font-medium transition",
            mode === "create" ? "bg-aila-primary text-white" : "text-aila-muted hover:text-aila-text"
          )}
        >
          Create
        </button>
        <button
          onClick={() => setMode("join")}
          className={clsx(
            "flex-1 rounded-md py-1.5 text-sm font-medium transition",
            mode === "join" ? "bg-aila-primary text-white" : "text-aila-muted hover:text-aila-text"
          )}
        >
          Join with invite
        </button>
      </div>

      {mode === "create" ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => setTemplate("company")}
              className={clsx(
                "flex items-center gap-3 rounded-lg border p-3 text-left transition",
                template === "company"
                  ? "border-aila-primary bg-aila-primary/10"
                  : "border-aila-border hover:bg-aila-surface2"
              )}
            >
              <Building2 className="h-5 w-5 text-aila-primary" />
              <div>
                <p className="text-sm font-semibold text-white">Aila Company Server</p>
                <p className="text-xs text-aila-muted">
                  Company, Development &amp; Meetings categories + a Top Secret room.
                </p>
              </div>
            </button>
            <button
              onClick={() => setTemplate("community")}
              className={clsx(
                "flex items-center gap-3 rounded-lg border p-3 text-left transition",
                template === "community"
                  ? "border-aila-primary bg-aila-primary/10"
                  : "border-aila-border hover:bg-aila-surface2"
              )}
            >
              <Users className="h-5 w-5 text-aila-primary" />
              <div>
                <p className="text-sm font-semibold text-white">Community Server</p>
                <p className="text-xs text-aila-muted">
                  Information, Development, Community &amp; Private categories.
                </p>
              </div>
            </button>
            <button
              onClick={() => setTemplate("blank")}
              className={clsx(
                "flex items-center gap-3 rounded-lg border p-3 text-left transition",
                template === "blank"
                  ? "border-aila-primary bg-aila-primary/10"
                  : "border-aila-border hover:bg-aila-surface2"
              )}
            >
              <Sparkles className="h-5 w-5 text-aila-primary" />
              <div>
                <p className="text-sm font-semibold text-white">Start from scratch</p>
                <p className="text-xs text-aila-muted">An empty server you build yourself.</p>
              </div>
            </button>
          </div>

          {template === "blank" && (
            <Input
              label="Server name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Server"
            />
          )}

          {error && <p className="text-sm text-aila-danger">{error}</p>}

          <Button onClick={handleCreate} loading={loading} className="w-full">
            Create server
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Input
            label="Invite code"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="e.g. 4x7bq2ka"
          />
          {error && <p className="text-sm text-aila-danger">{error}</p>}
          <Button onClick={handleJoin} loading={loading} className="w-full">
            Join server
          </Button>
        </div>
      )}
    </Modal>
  );
}
