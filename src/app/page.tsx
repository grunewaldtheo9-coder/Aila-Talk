import Link from "next/link";
import {
  MessageSquare,
  Mic,
  Video,
  Sparkles,
  ShieldCheck,
  Users,
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Discord-style communities",
    body: "Servers, categories, and channels for announcements, development, and community discussion — real-time, threaded, searchable.",
  },
  {
    icon: Users,
    title: "Professional collaboration",
    body: "Roles, permissions, and private team spaces built for companies, not just communities.",
  },
  {
    icon: Mic,
    title: "Voice channels",
    body: "Drop into a voice room instantly. Push-to-talk, mute controls, live presence.",
  },
  {
    icon: Video,
    title: "Video meetings",
    body: "Face-to-face meetings with screen share, presentation mode, and Top Secret rooms for restricted, secure calls.",
  },
  {
    icon: Sparkles,
    title: "Aila AI",
    body: "An AI assistant baked into every server, chat, and meeting — summaries, notes, tasks, translation, and moderation.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise security",
    body: "Granular roles, private rooms, and a security dashboard to keep your organization's conversations protected.",
  },
];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-aila-radial" />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-aila-gradient font-bold text-white shadow-glow">
            A
          </div>
          <span className="text-lg font-semibold tracking-tight">Aila Talk</span>
        </div>
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-aila-muted transition hover:text-aila-text"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-aila-gradient px-4 py-2 text-sm font-semibold text-white shadow-glow transition hover:opacity-90"
          >
            Get started
          </Link>
        </nav>
      </header>

      <section className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 pb-20 pt-16 text-center animate-fade-in">
        <span className="mb-6 rounded-full border border-aila-border bg-aila-panel px-4 py-1.5 text-xs font-medium text-aila-muted">
          By Aila Company Solutions
        </span>
        <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          The next-generation
          <br />
          <span className="bg-aila-gradient bg-clip-text text-transparent">communication ecosystem</span>
        </h1>
        <p className="mt-6 max-w-2xl text-balance text-lg text-aila-muted">
          Aila Talk combines Discord-style communities, professional team collaboration, secure private
          conversations, voice channels, video meetings, and AI-powered assistance — in one premium platform.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/register"
            className="rounded-xl bg-aila-gradient px-8 py-3 text-base font-semibold text-white shadow-glow transition hover:opacity-90"
          >
            Create your workspace
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-aila-border bg-aila-panel px-8 py-3 text-base font-semibold text-aila-text transition hover:bg-aila-hover"
          >
            I already have an account
          </Link>
        </div>
      </section>

      <section className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-5 px-6 pb-28 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div
            key={f.title}
            className="animate-slide-up rounded-2xl border border-aila-border bg-aila-panel p-6 transition hover:border-aila-primary/50 hover:bg-aila-hover"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-aila-primary/15 text-aila-primary">
              <f.icon size={20} />
            </div>
            <h3 className="mb-2 text-base font-semibold">{f.title}</h3>
            <p className="text-sm leading-relaxed text-aila-muted">{f.body}</p>
          </div>
        ))}
      </section>

      <footer className="relative z-10 border-t border-aila-border py-8 text-center text-sm text-aila-muted">
        © {new Date().getFullYear()} Aila Company Solutions. Aila Talk is the official communication platform of
        Aila Company Solutions.
      </footer>
    </main>
  );
}
