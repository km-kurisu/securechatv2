"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useEncryption } from "@/context/EncryptionContext";
import { decryptFile, decryptText } from "@/lib/encryption";
import { MESSAGE_PAYLOAD_VERSION } from "@/types/chat";
import type { ClearMessagePayload, MessageRecord } from "@/types/chat";
import { Avatar, Button, Chip } from "@heroui/react";
import { Download, Lock } from "lucide-react";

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
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <Lock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Select a chat to start messaging
          </p>
        </div>
      </div>
    );
  }

  if (!hasKey(chatId)) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center max-w-md p-6">
          <Lock className="mx-auto h-12 w-12 text-warning mb-4" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Generate or import the AES key for this chat to decrypt its history.
          </p>
        </div>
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
    <div ref={scrollRef} className="message-scroll flex-1 space-y-4 overflow-y-auto px-6 py-6">
      {messages.map((message) => {
        const isMine = message.sender_uid === user?.uid;
        const payload = decryptedPayloads[message.id];
        return (
          <div key={message.id} className={`flex items-start gap-2 ${isMine ? "justify-end" : "justify-start"}`}>
            {!isMine && (
              <Avatar
                size="sm"
                name={message.sender_uid.slice(0, 2).toUpperCase()}
                className="bg-linear-to-br from-primary-400 to-primary-600 text-white"
              />
            )}
            <div className={`flex flex-col max-w-[70%] ${isMine ? "items-end" : "items-start"}`}>
              <div
                className={`rounded-2xl px-4 py-3 ${
                  isMine
                    ? "bg-linear-to-r from-primary-500 to-cyan-400 text-white rounded-tr-sm"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-tl-sm"
                }`}
              >
                {!isMine && (
                  <p className="text-xs font-medium mb-1 opacity-70">
                    {message.sender_uid.slice(0, 8)}
                  </p>
                )}
                <p className="text-sm whitespace-pre-wrap wrap-break-word">
                  {payload?.text ?? payload?.fallback ?? "Decrypting..."}
                </p>
                {message.file_url && (
                  <Button
                    size="sm"
                    variant="flat"
                    className="mt-2 w-full"
                    onClick={() => downloadFile(message).catch((error) => console.error(error))}
                    startContent={<Download className="h-3 w-3" />}
                  >
                    {payload?.fileName || "Download file"}
                  </Button>
                )}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(message.sent_at).toLocaleTimeString([], { 
                    hour: "2-digit", 
                    minute: "2-digit" 
                  })}
                </span>
                {isMine && (
                  <Chip size="sm" variant="flat" className="h-4 px-1 text-[10px]">
                    ✓✓
                  </Chip>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {!messages.length && (
        <div className="flex h-full items-center justify-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No messages yet. Start the conversation below.
          </p>
        </div>
      )}
    </div>
  );
};
