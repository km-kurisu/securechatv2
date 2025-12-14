"use client";

import { FormEvent, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useEncryption } from "@/context/EncryptionContext";
import { encryptFile, encryptText } from "@/lib/encryption";
import { MESSAGE_PAYLOAD_VERSION } from "@/types/chat";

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
    return <div className="text-sm text-slate-500">Select a chat to send messages.</div>;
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
    <form onSubmit={submit} className="space-y-3">
      {!hasKey(chatId) && (
        <p className="text-xs text-amber-300">
          You must import or generate the chat key before sending encrypted content.
        </p>
      )}
      {error && <p className="text-xs text-rose-400">{error}</p>}
      <textarea
        className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        placeholder="Write an encrypted message"
        value={message}
        rows={3}
        onChange={(event) => setMessage(event.target.value)}
      />
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
        <label className="cursor-pointer rounded-full border border-white/10 px-4 py-2 hover:border-sky-400">
          Attach file
          <input
            type="file"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            ref={fileInputRef}
            className="hidden"
          />
        </label>
        {file && (
          <span className="rounded-full bg-white/10 px-3 py-1">
            {file.name} ({Math.round(file.size / 1024)} KB)
          </span>
        )}
        {file && (
          <button
            type="button"
            onClick={() => {
              setFile(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
            className="text-rose-300 hover:text-rose-200"
          >
            Clear
          </button>
        )}
      </div>
      <button
        type="submit"
        disabled={busy || !hasKey(chatId)}
        className="w-full rounded-2xl bg-sky-500 py-3 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? "Encrypting..." : "Send securely"}
      </button>
    </form>
  );
};
