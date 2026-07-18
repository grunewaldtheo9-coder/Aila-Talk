"use client";

import { useState } from "react";
import { Compass } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { CreateServerModal } from "@/components/servers/CreateServerModal";
import { primaryButtonClass } from "@/components/auth/AuthCard";

export default function DiscoverPage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar icon={<Compass size={18} />} title="Discover" />
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-aila-primary/15 text-aila-primary">
          <Compass size={28} />
        </div>
        <h1 className="text-lg font-semibold">Find your community</h1>
        <p className="max-w-sm text-sm text-aila-muted">
          Public server discovery is coming soon. For now, create your own server or join one with an invite code.
        </p>
        <button onClick={() => setModalOpen(true)} className={`${primaryButtonClass} w-auto px-6`}>
          Create or join a server
        </button>
      </div>
      <CreateServerModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
