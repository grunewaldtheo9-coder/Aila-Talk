import Link from "next/link";
import {
  Bot,
  Hash,
  Lock,
  MessageSquare,
  Mic,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { LogoWithName } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";

const FEATURES = [
  {
    icon: Hash,
    title: "Discord-style communities",
    description: "Servers, categories, and text channels for every team, project, and community.",
  },
  {
    icon: Mic,
    title: "Voice channels",
    description: "Drop into a voice room instantly with crystal-clear, low-latency audio powered by LiveKit.",
  },
  {
    icon: Video,
    title: "Video meetings",
    description: "Company meetings, community events, and presentations with screen sharing built in.",
  },
  {
    icon: Lock,
    title: "Top Secret rooms",
    description: "Restricted, invite-only meeting spaces with admin-controlled access for sensitive work.",
  },
  {
    icon: Sparkles,
    title: "Aila AI",
    description: "An AI assistant for chat, meeting summaries, notes, tasks, translation, and moderation.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise-grade security",
    description: "Firebase Authentication, granular roles, and a full security dashboard for every account.",
  },
];

const CHANNEL_PREVIEW = [
  { category: "INFORMATION", channels: ["announcements", "rules"] },
  { category: "DEVELOPMENT", channels: ["programming", "projects"] },
  { category: "COMMUNITY", channels: ["general", "discussions"] },
  { category: "PRIVATE", channels: ["confidential"], locked: true },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-aila-bg bg-aila-gradient text-aila-text">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <LogoWithName />
        <div className="flex items-center gap-3">
          <Link href="/login" className="px-4 py-2 text-sm font-medium text-aila-muted hover:text-white">
            Sign in
          </Link>
          <Link href="/register">
            <Button size="md">Get started</Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-20 pt-16 text-center">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-aila-border bg-aila-surface/60 px-4 py-1.5 text-xs font-medium text-aila-muted backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-aila-accent" /> By Aila Company Solutions
        </span>
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl">
          Communities, teams, and AI — <span className="text-aila-primary">together</span>.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-aila-muted">
          Aila Talk is the next-generation communication ecosystem: Discord-style communities,
          professional team collaboration, secure private conversations, voice, video, and an
          AI assistant baked into everything.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/register">
            <Button size="lg">Create your account</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="secondary">
              Sign in
            </Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-aila-border bg-aila-surface/70 shadow-card backdrop-blur lg:grid-cols-[260px_1fr]">
          <div className="border-b border-aila-border bg-aila-surface2/60 p-5 lg:border-b-0 lg:border-r">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-aila-muted">
              Aila Community
            </p>
            <div className="space-y-4">
              {CHANNEL_PREVIEW.map((group) => (
                <div key={group.category}>
                  <p className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-aila-muted">
                    {group.locked && <Lock className="h-3 w-3 text-aila-topsecret" />}
                    {group.category}
                  </p>
                  {group.channels.map((channel) => (
                    <div key={channel} className="flex items-center gap-1.5 py-1 text-sm text-aila-muted">
                      <Hash className="h-3.5 w-3.5" /> {channel}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-center gap-4 p-8">
            <div className="flex items-center gap-2 text-sm text-aila-muted">
              <MessageSquare className="h-4 w-4" /> #general
            </div>
            <div className="flex gap-3">
              <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-aila-primary to-aila-accent" />
              <div className="rounded-2xl rounded-tl-sm bg-aila-surface3 px-4 py-2.5 text-sm text-aila-text">
                Welcome to Aila Talk! Try asking Aila AI to summarize this thread.
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <div className="rounded-2xl rounded-tr-sm bg-aila-primary px-4 py-2.5 text-sm text-white">
                Aila, can you summarize what the team decided today?
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-aila-accent">
                <Bot className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-aila-border bg-aila-surface2 px-4 py-3 text-sm text-aila-muted">
              <Sparkles className="h-4 w-4 text-aila-primary" /> Aila AI is generating a summary…
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-white">Everything your organization needs</h2>
          <p className="mt-2 text-aila-muted">Discord + Microsoft Teams + AI, in one platform.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-aila-border bg-aila-surface/70 p-6 backdrop-blur transition hover:border-aila-primary/60 hover:shadow-glow"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-aila-primary/15">
                <Icon className="h-5 w-5 text-aila-primary" />
              </div>
              <h3 className="mb-1.5 font-semibold text-white">{title}</h3>
              <p className="text-sm text-aila-muted">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-28 text-center">
        <div className="rounded-3xl border border-aila-border bg-gradient-to-br from-aila-primary/15 to-aila-accent/15 p-12">
          <Users className="mx-auto mb-4 h-10 w-10 text-aila-primary" />
          <h2 className="text-3xl font-bold text-white">Ready to bring your team together?</h2>
          <p className="mx-auto mt-3 max-w-xl text-aila-muted">
            Spin up the Aila Company Server in seconds — announcements, development, meetings,
            and a Top Secret room, all pre-configured.
          </p>
          <Link href="/register" className="mt-6 inline-block">
            <Button size="lg">Get started for free</Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-aila-border px-6 py-8 text-center text-xs text-aila-muted">
        © {new Date().getFullYear()} Aila Company Solutions. All rights reserved.
      </footer>
    </div>
  );
}
