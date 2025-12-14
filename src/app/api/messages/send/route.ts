import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/neon";
import { handleRouteError, HttpError, requireSession } from "@/lib/serverAuth";

const bodySchema = z.object({
  chatId: z.string().uuid(),
  ciphertext: z.string().min(1),
  fileUrl: z.string().url().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const payload = bodySchema.parse(await request.json());

    const membership = await sql`
      SELECT 1 FROM chat_members WHERE chat_id = ${payload.chatId} AND uid = ${session.uid} LIMIT 1;
    `;

    if (!membership.length) {
      throw new HttpError(403, "You are not a member of this chat");
    }

    const messageId = crypto.randomUUID();

    const rows = await sql`
      INSERT INTO messages (id, chat_id, sender_uid, ciphertext, file_url)
      VALUES (${messageId}, ${payload.chatId}, ${session.uid}, ${payload.ciphertext}, ${payload.fileUrl ?? null})
      RETURNING id, chat_id, sender_uid, ciphertext, file_url, sent_at;
    `;

    return NextResponse.json({ message: rows[0] });
  } catch (error) {
    return handleRouteError(error);
  }
}
