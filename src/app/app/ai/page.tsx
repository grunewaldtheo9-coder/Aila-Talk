"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Sparkles } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { AilaChatPanel } from "@/components/ai/AilaChatPanel";
import { useAuth } from "@/lib/auth/AuthContext";
import type { AiHistoryScope } from "@/types";

function AilaAiContent() {
  const { profile } = useAuth();
  const searchParams = useSearchParams();
  const scope = (searchParams.get("scope") as AiHistoryScope) ?? "dm";
  const scopeId = searchParams.get("scopeId") ?? profile?.uid ?? "general";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TopBar icon={<Sparkles size={18} />} title="Aila AI" subtitle="Your built-in assistant" />
      {profile && <AilaChatPanel scope={scope} scopeId={scopeId} />}
    </div>
  );
}

export default function AilaAiPage() {
  return (
    <Suspense fallback={<div className="flex flex-1" />}>
      <AilaAiContent />
    </Suspense>
  );
}
