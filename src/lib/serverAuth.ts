import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebaseAdmin";
import { sql } from "@/lib/neon";
import { ZodError } from "zod";

export type SessionUser = {
  uid: string;
  email?: string;
  displayName?: string;
  photoURL?: string;
};

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function handleRouteError(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Invalid request payload", issues: error.issues },
      { status: 400 }
    );
  }

  console.error("Unhandled API error", error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}

export async function requireSession(request: NextRequest): Promise<SessionUser> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new HttpError(401, "Missing Firebase ID token");
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = await adminAuth.verifyIdToken(token, true);
    const sessionUser: SessionUser = {
      uid: decoded.uid,
      email: decoded.email ?? undefined,
      displayName: decoded.name ?? decoded.email ?? undefined,
      photoURL: decoded.picture ?? undefined,
    };

    await sql`
      INSERT INTO users (uid, display_name, avatar_url)
      VALUES (${sessionUser.uid}, ${sessionUser.displayName ?? null}, ${sessionUser.photoURL ?? null})
      ON CONFLICT (uid) DO UPDATE SET
        display_name = EXCLUDED.display_name,
        avatar_url = EXCLUDED.avatar_url;
    `;

    return sessionUser;
  } catch (error) {
    console.error("Token verification failed", error);
    throw new HttpError(401, "Invalid Firebase token");
  }
}
