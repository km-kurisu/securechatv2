export type MessageRecord = {
  id: string;
  chat_id: string;
  sender_uid: string;
  ciphertext: string;
  file_url: string | null;
  sent_at: string;
};

export type ChatSummary = {
  id: string;
  name: string;
  created_at: string;
  member_uids: string[];
  last_message: {
    sender_uid: string;
    ciphertext: string;
    sent_at: string;
    file_url: string | null;
  } | null;
};

export type ClearMessagePayload = {
  version: 1;
  text?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
};

export const MESSAGE_PAYLOAD_VERSION = 1;
