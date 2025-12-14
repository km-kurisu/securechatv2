# Environment Setup Guide

Use this checklist to configure every secret the app needs before running `npm run dev` or deploying to Vercel.

## 1. Firebase (Client SDK)
1. Create a Firebase project (or reuse an existing one).
2. Enable **Authentication → Sign-in method** for Google and Email/Password.
3. In **Project settings → General**, add a new Web app.
4. Copy the config snippet into `.env.local`:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   NEXT_PUBLIC_FIREBASE_APP_ID=...
   ```
5. These values are public-ish and can be used in the browser, but keep them in env files for convenience.

## 2. Firebase Admin (Server SDK)
1. In the Firebase console, open **Project settings → Service accounts** and click *Generate new private key* (JSON download).
2. Populate the server-side variables:
   ```
   FIREBASE_ADMIN_PROJECT_ID=your-project-id
   FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxx@your-project-id.iam.gserviceaccount.com
   FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```
3. Keep the quotes and `\n` escapes exactly as shown so the key parses correctly at runtime.

## 3. Neon PostgreSQL
1. Create a Neon project and database (the free tier works).
2. Copy the pooled connection string (ends with `neon.tech` and `pooler`).
3. Run the schema once:
   ```bash
   psql "<your connection string>" -f db/neon-schema.sql
   ```
4. Add the connection string to `.env.local`:
   ```
   NEON_DATABASE_URL=postgres://user:password@host/db?sslmode=require
   ```

## 4. Cloudinary (Encrypted uploads)
1. Create a Cloudinary account (or use an existing one).
2. Under **Dashboard**, grab these credentials:
   ```
   CLOUDINARY_CLOUD_NAME=...
   CLOUDINARY_API_KEY=...
   CLOUDINARY_API_SECRET=...
   CLOUDINARY_ENCRYPTED_FOLDER=cryptchat/encrypted  # or any folder you prefer
   ```
3. In Cloudinary **Settings → Security**, enable *Authenticated* (or Private) delivery to keep encrypted blobs inaccessible without signed URLs.
4. Optionally create the folder in advance so uploads stay organized.

## 5. Quick Verification
- Use `cp .env.local.example .env.local` as a starter template.
- Ensure **no variable is left blank**; the app throws at startup if anything is missing.
- After saving `.env.local`, restart `npm run dev` so Next.js reloads the configuration.

Once every section above is filled in, you can sign in, create chats, and all ciphertext will round-trip securely through Firebase, Neon, and Cloudinary.
