## CryptChat

Production-ready end-to-end encrypted chat built with Next.js App Router, Firebase Authentication, Neon serverless Postgres, Cloudinary, and the Web Crypto API. Messages and attachments are encrypted in the browser and only ciphertext (plus encrypted metadata) reaches the backend.

### Feature Highlights

- Firebase Authentication with Google or email/password, including secure token refresh.
- AES-GCM per-chat symmetric keys managed client-side with the Web Crypto API and stored locally.
- Serverless API routes on Vercel that verify Firebase tokens with the Admin SDK and never decrypt payloads.
- Neon Postgres storage for users, chats, memberships, and encrypted messages (schema in `db/neon-schema.sql`).
- Cloudinary signed uploads for encrypted blobs (resource_type `raw`, access mode `authenticated`).
- Polling-based real-time updates via SWR revalidation every few seconds.
- Clear separation between client-only crypto helpers and server-only validation/database logic.

## Prerequisites

1. **Firebase project** with Authentication enabled (Google + Email/Password providers). Generate a service-account key for Firebase Admin.
2. **Neon Postgres** database. Run the SQL in `db/neon-schema.sql` to provision tables and indexes.
3. **Cloudinary** account. Create a folder (default `cryptchat/encrypted`) and ensure authenticated or private delivery is enabled.
4. **Node.js 20+** and npm.

## Environment Variables

Copy `.env.local.example` to `.env.local` and fill in the values:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
NEON_DATABASE_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_ENCRYPTED_FOLDER=cryptchat/encrypted
```

> TIP: Keep the private key quotes and `\n` escape sequences exactly as shown so the Admin SDK can hydrate the key correctly.

## Local Development

```bash
npm install    # already executed once, re-run after editing package.json
npm run dev    # start Next.js with hot reload
npm run lint   # eslint checks
npm run build  # production build
```

By default the app listens on http://localhost:3000.

## Database Schema

`db/neon-schema.sql` provisions:

- `users` table keyed by Firebase UID.
- `chats` table with a UUID primary key and human-readable name.
- `chat_members` join table (indexed composite key).
- `messages` table storing ciphertext, encrypted metadata, optional Cloudinary URL, plus indexes on `chat_id` and `sent_at`.

Apply the schema with any PostgreSQL client, e.g. `psql "$NEON_DATABASE_URL" -f db/neon-schema.sql`.

## API Surface

| Route | Method | Description |
| --- | --- | --- |
| `/api/chats` | GET | List chats for the authenticated user (includes member UID list and last encrypted message). |
| `/api/chats` | POST | Create a new chat and register member UIDs. Caller is auto-added. |
| `/api/messages` | GET | Fetch encrypted messages for a chat (auth + membership required). |
| `/api/messages/send` | POST | Persist a ciphertext payload plus optional Cloudinary URL. |
| `/api/cloudinary/sign` | POST | Validate chat membership and return signed upload params for encrypted files. |

Every route calls `requireSession` to verify the Firebase ID token and upsert the corresponding user row in Neon.

## Client Architecture

- `src/context/AuthContext.tsx` keeps Firebase Auth state and ID tokens fresh for API calls.
- `src/context/EncryptionContext.tsx` stores AES keys per chat in `localStorage` and exposes helpers to import/export/regenerate them.
- `src/lib/encryption.ts` wraps Web Crypto for AES-GCM, base64 handling, and file encryption.
- `src/hooks/useChats.ts` and `src/hooks/useMessages.ts` poll the respective API routes with SWR.
- `src/components/chat/*` render the sidebar, key manager, thread view, and message composer.
- `src/app/api/**` implement the serverless endpoints described above.

## Security Notes

- Secrets are only read from environment variables—never hard-code credentials.
- Server routes verify Firebase tokens via the Admin SDK and ensure the caller is a `chat_members` entry before touching data.
- Messages/files are always encrypted client-side; the backend persists ciphertext, file URLs, and timestamps only.
- Cloudinary uploads are restricted to authenticated raw assets, so blobs remain private even if the URL leaks.
- Per-chat AES keys never leave the browser except when users manually copy/share them out-of-band.

## Deployment (Vercel)

1. **Push to GitHub.** Vercel imports repositories directly, so ensure your `main` branch contains the latest schema and env templates.
2. **Create a Vercel project.** From the Vercel dashboard choose *Add Project → Import Git Repository* and select this repo. Build command stays `next build`, output directory `.next`.
3. **Add environment variables** (Production + Preview) matching `.env.local`. In the UI paste each of:
	- `NEXT_PUBLIC_FIREBASE_*` values (6 keys)
	- `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`
	- `NEON_DATABASE_URL`
	- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_ENCRYPTED_FOLDER`
	You can also sync via CLI: `vercel env add VARIABLE_NAME`.
4. **Confirm the database schema is loaded.** Run `psql "$NEON_DATABASE_URL" -f db/neon-schema.sql` locally once; Vercel just reuses the same Neon instance.
5. **Trigger the first deploy.** Click *Deploy* (or run `vercel --prod`). Vercel builds the Next.js app, provisions serverless API routes, and hosts the static/client bundle.
6. **Post-deploy checks.**
	- Visit the Vercel deployment URL, sign in via Firebase, and create a chat.
	- Upload a test attachment to confirm Cloudinary access.
	- In the Vercel dashboard → *Functions*, verify there are no runtime errors.

For local parity, you can pull cloud env vars down later with `vercel env pull .env.local.vercel` and copy into `.env.local`.

## Next Steps

- Integrate Pusher or WebSockets if you prefer push-based updates instead of polling.
- Add message reactions, read receipts, or more granular key rotation policies.
- Extend the database schema if you need organization- or workspace-level access controls.
