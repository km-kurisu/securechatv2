"use client";

import { FormEvent, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useEncryption } from "@/context/EncryptionContext";
import { encryptFile, encryptText } from "@/lib/encryption";
import { MESSAGE_PAYLOAD_VERSION } from "@/types/chat";
import { Button, Textarea, Badge, Chip } from "@heroui/react";
import { Paperclip, Send, X, Lock } from "lucide-react";

type Props = {
  chatId: string | null;
  onMessageSent?: () => void;
};

export const MessageInput = ({ chatId, onMessageSent }: Props) => {
  const { idToken } = useAuth();
  const { getKey, hasKey } = useEncryption();
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!chatId) {
    return (
      <div className="border-t border-gray-200 dark:border-gray-800 p-4 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">Select a chat to send messages.</p>
      </div>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!idToken) return;
    const key = getKey(chatId);
    if (!key) {
      setError("Generate or import the AES key before sending.");
      return;
    }
    if (!message.trim() && !file) {
      setError("Enter a message or attach a file.");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      let fileUrl: string | null = null;
      if (file) {
        const encryptedBlob = await encryptFile(file, key);
        const signResponse = await fetch("/api/cloudinary/sign", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ chatId }),
        });
        if (!signResponse.ok) {
          throw new Error("Failed to sign Cloudinary upload");
        }
        const signedPayload = await signResponse.json();
        const formData = new FormData();
        formData.append(
          "file",
          new File([encryptedBlob], `${file.name}.enc`, { type: "application/octet-stream" })
        );
        formData.append("api_key", signedPayload.apiKey);
        formData.append("timestamp", String(signedPayload.timestamp));
        formData.append("signature", signedPayload.signature);
        formData.append("folder", signedPayload.folder);
        formData.append("resource_type", signedPayload.resourceType);
        formData.append("access_mode", signedPayload.accessMode);
        formData.append("public_id", signedPayload.publicId);

        const upload = await fetch(
          `https://api.cloudinary.com/v1_1/${signedPayload.cloudName}/${signedPayload.resourceType}/upload`,
          {
            method: "POST",
            body: formData,
          }
        );
        if (!upload.ok) {
          const errorPayload = await upload.json().catch(async () => {
            try {
              return await upload.text();
            } catch {
              return null;
            }
          });
          const errorMessage =
            typeof errorPayload === "string"
              ? errorPayload
              : errorPayload?.error?.message ?? "Cloudinary upload failed";
          throw new Error(errorMessage);
        }
        const uploadJson = await upload.json();
        fileUrl = uploadJson.secure_url;
      }

      const payload = {
        version: MESSAGE_PAYLOAD_VERSION,
        text: message.trim() || undefined,
        fileName: file?.name,
        fileSize: file?.size,
        mimeType: file?.type,
      };

      const ciphertext = await encryptText(JSON.stringify(payload), key);

      const response = await fetch("/api/messages/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ chatId, ciphertext, fileUrl }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Failed to send message");
      }

      setMessage("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onMessageSent?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send message");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 p-4">
      {!hasKey(chatId) && (
        <div className="mb-3 rounded-lg bg-warning/10 border border-warning/20 px-3 py-2">
          <p className="text-xs text-warning flex items-center gap-2">
            <Lock className="h-3 w-3" />
            You must import or generate the chat key before sending encrypted content.
          </p>
        </div>
      )}
      {error && (
        <div className="mb-3 rounded-lg bg-error/10 border border-error/20 px-3 py-2">
          <p className="text-xs text-error">{error}</p>
        </div>
      )}
      <div className="flex items-end gap-2">
        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          ref={fileInputRef}
          className="hidden"
        />
        <Button
          type="button"
          isIconOnly
          variant="flat"
          size="lg"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach file"
        >
          <Paperclip className="h-5 w-5" />
        </Button>
        
        <div className="flex-1">
          <Textarea
            placeholder="Type an encrypted message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            minRows={1}
            maxRows={4}
            variant="bordered"
            size="lg"
          />
          {file && (
            <Chip
              className="mt-2"
              onClose={() => {
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              endContent={<X className="h-3 w-3" />}
            >
              {file.name} ({Math.round(file.size / 1024)} KB)
            </Chip>
          )}
        </div>

        <Badge
          content={<Lock className="h-2 w-2" />}
          color="success"
          size="sm"
          placement="top-left"
          isInvisible={!hasKey(chatId)}
        >
          <Button
            type="submit"
            disabled={busy || !hasKey(chatId)}
            color="primary"
            isIconOnly
            size="lg"
            aria-label="Send message"
          >
            <Send className="h-5 w-5" />
          </Button>
        </Badge>
      </div>
    </form>
  );
};
