import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/neon";
import { cloudinaryClient, cloudinarySecret, encryptedFolder } from "@/lib/cloudinary";
import { handleRouteError, HttpError, requireSession } from "@/lib/serverAuth";

const bodySchema = z.object({
  chatId: z.string().uuid(),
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

    const timestamp = Math.round(Date.now() / 1000);
    const folder = `${encryptedFolder}/${payload.chatId}`;
    const publicId = `${payload.chatId}/${crypto.randomUUID()}`;
    const resourceType = "raw";
    const accessMode = "authenticated";

    const signature = cloudinaryClient.utils.api_sign_request(
      {
        timestamp,
        folder,
        public_id: publicId,
        access_mode: accessMode,
      },
      cloudinarySecret
    );

    return NextResponse.json({
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      timestamp,
      signature,
      folder,
      publicId,
      resourceType,
      accessMode,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
