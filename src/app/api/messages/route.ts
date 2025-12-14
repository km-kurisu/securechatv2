import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/neon";
import { handleRouteError, HttpError, requireSession } from "@/lib/serverAuth";

const querySchema = z.object({
  chatId: z.string().uuid(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({ chatId: searchParams.get("chatId") });

    if (!parsed.success) {
      throw new HttpError(400, "chatId query parameter is required");
    }

    const session = await requireSession(request);

    const membership = await sql`
      SELECT 1 FROM chat_members WHERE chat_id = ${parsed.data.chatId} AND uid = ${session.uid} LIMIT 1;
    `;

    if (!membership.length) {
      throw new HttpError(403, "You are not a member of this chat");
    }

    const rows = await sql`
      SELECT id, chat_id, sender_uid, ciphertext, file_url, sent_at
      FROM messages
      WHERE chat_id = ${parsed.data.chatId}
      ORDER BY sent_at ASC
      LIMIT 500;
    `;

    return NextResponse.json({ messages: rows });
  } catch (error) {
    return handleRouteError(error);
  }
}
