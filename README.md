# Aila Talk

**By Aila Company Solutions**

Aila Talk is a next-generation communication ecosystem combining Discord-style
communities, professional team collaboration, secure private conversations,
voice channels, video meetings, and an AI assistant — all in one platform.

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Authentication | Firebase Authentication (email/password, Google, email verification, password reset) |
| Database | Firebase Firestore (users, servers, categories, channels, roles, friends, notifications, meetings, AI history) |
| Chat | Stream Chat (servers, text channels, DMs, groups, reactions, threads, replies, files, search, typing indicators, presence) |
| Voice & Video | LiveKit (voice channels, video meetings, screen sharing, presentation mode, restricted Top Secret rooms) |
| AI Assistant | Aila AI, powered by the Claude API (chat assistant, meeting summaries, notes, tasks, translation, smart moderation) |

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

You will need:

- **Firebase** — create a project at [console.firebase.google.com](https://console.firebase.google.com),
  enable **Authentication** (Email/Password + Google providers) and **Firestore**,
  then copy the web app config into `NEXT_PUBLIC_FIREBASE_*`. Generate a service
  account key (Project settings → Service accounts) for the `FIREBASE_ADMIN_*` variables.
- **Stream Chat** — create an app at [getstream.io](https://getstream.io) and copy
  the API key/secret into `NEXT_PUBLIC_STREAM_API_KEY` / `STREAM_API_SECRET`.
- **LiveKit** — create a project on [LiveKit Cloud](https://livekit.io) (or self-host)
  and copy the WebSocket URL, API key, and secret into the `LIVEKIT_*` variables.
- **Aila AI** — generate an API key from the Anthropic Console and set `ANTHROPIC_API_KEY`.

### 3. Deploy Firestore security rules & indexes

```bash
npm install -g firebase-tools   # if you don't have it already
firebase login
firebase deploy --only firestore:rules,firestore:indexes
```

### 4. Run the app

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Project structure

```
src/
  app/                     Next.js App Router pages
    (auth)/                Login, register, email verification, password reset
    app/                   The authenticated application shell
      servers/[serverId]/  Server + channel routing
      dm/                  Direct messages
      meetings/            Video meetings
      settings/            Profile, privacy, security settings
      security-dashboard/  Account protection overview
    api/
      stream/token/        Mints Stream Chat user tokens
      livekit/token/       Mints role-aware LiveKit access tokens
      ai/                  Aila AI chat, summarize, translate, moderate endpoints
  components/              UI building blocks (chat, voice, ai, layout, servers, settings)
  contexts/                 Auth + Server React contexts
  hooks/                     Stream Chat connection, member profile hooks
  lib/
    firebase/               Client + Admin SDK setup, auth helpers, Firestore data layer
    stream/                 Stream Chat client helpers
    livekit/                LiveKit client helpers
    ai/                     Anthropic ("Aila AI") client + server helpers
    permissions.ts          Role-based permission logic
    seed/                   Default server templates (Aila Company Server, Aila Community)
  types/                    Shared domain types
firestore.rules             Firestore security rules
firestore.indexes.json      Firestore composite indexes
```

## Roles & permissions

Aila Talk ships with five roles: **Owner**, **Administrator**, **Moderator**,
**Member**, and **Guest** — each mapped to a set of permissions (manage server,
create channels, delete messages, manage members, access private rooms, and
more) defined in `src/lib/permissions.ts` and enforced both in the UI and in
Firestore security rules / API routes.

## Default server templates

Creating a server offers two ready-made templates:

- **Aila Company Server** — `COMPANY` (announcements, updates), `DEVELOPMENT`
  (coding, roadmap), `MEETINGS` (team-meeting, private-meeting), plus a
  restricted **🔒 Top Secret Room** video channel.
- **Aila Community** — `INFORMATION` (announcements, rules), `DEVELOPMENT`
  (programming, projects), `COMMUNITY` (general, discussions), and a `PRIVATE`
  category with a restricted `confidential` channel.

## Security

- All Firestore access is governed by `firestore.rules`, scoped to server
  membership and role.
- Stream Chat and LiveKit tokens are minted server-side in `/api/stream/token`
  and `/api/livekit/token` after verifying the caller's Firebase ID token.
- Access to Top Secret rooms is re-checked server-side on every LiveKit token
  request against the server's `topSecretMemberIds` and the caller's roles —
  never trusted from the client.
