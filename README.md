# Aila Talk

Aila Talk is a Discord-style communication platform by **Aila Company Solutions** — servers, channels,
private conversations, voice channels, video meetings, and an integrated AI assistant, built with
Next.js, Firebase, Stream Chat, and LiveKit.

## Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Auth & data:** Firebase Authentication + Firestore
- **Messaging:** Stream Chat (servers, DMs, threads, reactions, attachments, typing/presence)
- **Voice & video:** LiveKit (voice channels, video meetings, screen share, Top Secret rooms)
- **AI:** Aila AI, powered by ChatGPT (OpenAI API) — chat assistant, meeting summaries, notes

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in real values, see below
npm run dev
```

### Required environment variables

See `.env.example` for the full list. You need:

1. **Firebase** — client config from Firebase Console → Project Settings → General.
2. **Firebase Admin service account** (`FIREBASE_SERVICE_ACCOUNT_KEY`) — Project Settings →
   Service Accounts → Generate new private key. Paste the JSON as a single line, or base64-encode
   it. This is required for the Stream/LiveKit token routes and for any server-verified API calls —
   without it, `/api/stream/token` and `/api/livekit/token` return 503.
3. **Stream Chat** — API key/secret from your Stream dashboard.
4. **LiveKit** — WebSocket URL, API key, and secret from your LiveKit Cloud project.
5. **OpenAI** (`OPENAI_API_KEY`, optional `OPENAI_MODEL` — defaults to `gpt-4o`) — for the Aila AI
   assistant. Without it, `/api/ai/*` return 503 and the assistant UI shows a friendly "not
   configured" message.

**Never commit `.env.local`.** It's gitignored. Only placeholders belong in `.env.example` /
version control.

### One-time Firebase project setup

1. **Enable Firestore** — Firebase Console → Build → Firestore Database → Create database
   (Native mode). *This project's Firestore database was not yet enabled at the time this app was
   built — Authentication worked, but Firestore calls will fail with `PERMISSION_DENIED /
   SERVICE_DISABLED` until you enable it.*
2. **Enable Auth providers** — Authentication → Sign-in method → enable Email/Password and Google.
3. **Deploy security rules** — `firestore.rules` in this repo defines who can read/write what
   (server membership, role-gated channels, private notification/AI-history subcollections, etc).
   Deploy with the Firebase CLI:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules --project <your-project-id>
   ```

### Seeding a demo server (optional)

```bash
OWNER_UID=<a-firebase-uid> npm run seed
```

Creates an "Aila Company Server" with COMPANY / DEVELOPMENT / MEETINGS categories for that user.
Every server created from the UI is auto-seeded with the spec's INFORMATION / DEVELOPMENT /
COMMUNITY / PRIVATE categories and channels (`announcements`, `rules`, `programming`, `projects`,
`general`, `discussions`, `confidential`).

## How the pieces fit together

- **Auth** (`src/lib/auth`, `src/app/(auth)`) — Firebase email/password + Google sign-in, email
  verification, password reset, session handling via `AuthContext`.
- **Servers & channels** (`src/lib/firestore/servers.ts`, `src/components/layout`) — Firestore
  holds servers, categories, channels, roles, and membership. Creating a server seeds the default
  category/channel structure and the five roles (Owner, Administrator, Moderator, Member, Guest)
  with a starting permission matrix.
- **Chat** (`src/components/chat`, `src/app/api/stream/token`) — each text channel and DM maps to a
  Stream Chat channel. The client never talks to Stream directly with a secret: it authenticates to
  our API with a Firebase ID token, and the server mints a short-lived Stream user token.
- **Voice/video** (`src/components/voice`, `src/app/api/livekit/token`) — the LiveKit token route
  re-derives the room and access rules from Firestore itself (server membership, channel
  `isTopSecret`/`allowedUserIds`, or meeting participant list) rather than trusting anything the
  client sends, so a client can't grant itself access to a Top Secret room by editing a request.
- **Aila AI** (`src/components/ai`, `src/app/api/ai`) — a ChatGPT-backed assistant reachable from any
  server channel, DM, or meeting via "Ask Aila AI"; conversation history is stored per-user in
  Firestore. Meeting notes can be summarized into a structured summary + action items.
- **Security** — Firestore rules scope reads/writes to server membership and ownership; the
  Firebase Admin SDK verifies ID tokens server-side before issuing any Stream/LiveKit token; secrets
  (Stream secret, LiveKit secret, OpenAI key, service account) are server-only environment
  variables and are never sent to the browser.

## Known simplifications

This is a full working scaffold, not a finished enterprise product. A few things are intentionally
simplified and would need more work for production use:

- **Two-factor authentication** is shown on the security dashboard as "coming soon" — it isn't
  wired up (Firebase multi-factor auth needs phone verification + reCAPTCHA setup).
- **Voice channels** are a dedicated page rather than a persistent floating bar you stay connected
  to while browsing other channels (how Discord itself behaves).
- **Meeting summaries** work from manually-added notes, not live speech-to-text transcription.
- **Message-level notifications/mentions** aren't pushed from Stream via webhooks yet — the
  notification system (friend requests, invites) is fully wired, but a Stream webhook → Firestore
  notification bridge would be the next step for mention pings.
- **Public server discovery** is a placeholder; joining currently happens via invite code.
