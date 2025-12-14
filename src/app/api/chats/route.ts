import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/neon";
import { handleRouteError, HttpError, requireSession } from "@/lib/serverAuth";

const createChatSchema = z.object({
  name: z.string().min(3).max(80),
  memberUids: z.array(z.string().min(3)).min(1),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const rows = await sql`
      SELECT
        c.id,
        c.name,
        c.created_at,
        (
          SELECT array_agg(cm.uid ORDER BY cm.uid)
          FROM chat_members cm
          WHERE cm.chat_id = c.id
        ) AS member_uids,
        (
          SELECT json_build_object(
            'sender_uid', m.sender_uid,
            'ciphertext', m.ciphertext,
            'file_url', m.file_url,
            'sent_at', m.sent_at
          )
          FROM messages m
          WHERE m.chat_id = c.id
          ORDER BY m.sent_at DESC
          LIMIT 1
        ) AS last_message
      FROM chats c
      WHERE EXISTS (
        SELECT 1 FROM chat_members cm WHERE cm.chat_id = c.id AND cm.uid = ${session.uid}
      )
      ORDER BY c.created_at DESC;
    `;

    return NextResponse.json({ chats: rows });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const parsed = createChatSchema.safeParse(await request.json());

    if (!parsed.success) {
      throw new HttpError(400, "Invalid chat payload");
    }

    const payload = parsed.data;

    const uniqueMembers = Array.from(new Set([...payload.memberUids, session.uid]));
    const chatId = crypto.randomUUID();

    await sql`
      WITH new_chat AS (
        INSERT INTO chats (id, name)
        VALUES (${chatId}, ${payload.name})
        RETURNING id
      ), members AS (
        SELECT UNNEST(${uniqueMembers}::text[]) AS uid
      )
      INSERT INTO chat_members (chat_id, uid)
      SELECT new_chat.id, members.uid
      FROM new_chat
      CROSS JOIN members;
    `;

    return NextResponse.json({ chatId }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
