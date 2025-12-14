"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useEncryption } from "@/context/EncryptionContext";
import { decryptFile, decryptText } from "@/lib/encryption";
import { MESSAGE_PAYLOAD_VERSION } from "@/types/chat";
import type { ClearMessagePayload, MessageRecord } from "@/types/chat";

const bubbleClass = (isMine: boolean) =>
  `max-w-xl rounded-3xl px-4 py-3 text-sm ${
    isMine
      ? "bg-gradient-to-l from-sky-500 to-cyan-400 text-black ml-auto"
      : "bg-white/5 text-white"
  }`;

type Props = {
  chatId: string | null;
  messages: MessageRecord[];
};

type Decrypted = ClearMessagePayload & { fallback?: string };

export const MessageList = ({ chatId, messages }: Props) => {
  const { user } = useAuth();
  const { getKey, hasKey } = useEncryption();
  const [decryptedPayloads, setDecryptedPayloads] = useState<Record<string, Decrypted>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const key = useMemo(() => (chatId ? getKey(chatId) : null), [chatId, getKey]);

  useEffect(() => {
    let cancelled = false;
    const decodeMessages = async () => {
      if (!chatId || !key || !messages.length) {
        setDecryptedPayloads({});
        return;
      }
      const entries = await Promise.all(
        messages.map(async (message) => {
          try {
            const clear = await decryptText(message.ciphertext, key);
            const parsed = JSON.parse(clear) as ClearMessagePayload;
            if (parsed.version !== MESSAGE_PAYLOAD_VERSION) {
              throw new Error("Unsupported payload version");
            }
            return [message.id, parsed] as const;
          } catch (error) {
            console.warn("Unable to decrypt message", error);
            return [
              message.id,
              {
                version: MESSAGE_PAYLOAD_VERSION,
                fallback: "Unable to decrypt",
              } satisfies Decrypted,
            ] as const;
          }
        })
      );
      if (!cancelled) {
        setDecryptedPayloads(Object.fromEntries(entries));
      }
    };

    decodeMessages();
    return () => {
      cancelled = true;
    };
  }, [chatId, key, messages]);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages.length]);

  if (!chatId) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
        Select a chat to start messaging.
      </div>
    );
  }

  if (!hasKey(chatId)) {
    return (
      <div className="flex flex-1 items-center justify-center text-center text-sm text-slate-400">
        Generate or import the AES key for this chat to decrypt its history.
      </div>
    );
  }

  const downloadFile = async (message: MessageRecord) => {
    if (!message.file_url || !key) return;
    const payload = decryptedPayloads[message.id];
    const response = await fetch(message.file_url);
    if (!response.ok) throw new Error("Failed to download file");
    const encryptedBlob = await response.blob();
    const decrypted = await decryptFile(encryptedBlob, key);
    const fileName = payload?.fileName ?? `encrypted-${message.id}.bin`;
    const mimeType = payload?.mimeType ?? "application/octet-stream";
    const blob = new Blob([decrypted], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div ref={scrollRef} className="message-scroll flex-1 space-y-4 overflow-y-auto px-4 py-6">
      {messages.map((message) => {
        const isMine = message.sender_uid === user?.uid;
        const payload = decryptedPayloads[message.id];
        return (
          <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
            <div className={bubbleClass(isMine)}>
              <div className="text-[11px] uppercase tracking-[0.3em] text-white/70">
                {isMine ? "You" : message.sender_uid.slice(0, 8)}
              </div>
              <p className="mt-1 whitespace-pre-wrap">
                {payload?.text ?? payload?.fallback ?? "Decrypting..."}
              </p>
              {message.file_url && (
                <button
                  onClick={() => downloadFile(message).catch((error) => console.error(error))}
                  className="mt-3 w-full rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:border-sky-300 hover:text-sky-100"
                >
                  Download encrypted file {payload?.fileName ? `(${payload.fileName})` : ""}
                </button>
              )}
              <p className="mt-2 text-right text-[10px] uppercase tracking-[0.3em] text-white/70">
                {new Date(message.sent_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>
        );
      })}
      {!messages.length && (
        <div className="text-center text-xs text-slate-500">
          No messages yet. Start the conversation below.
        </div>
      )}
    </div>
  );
};
