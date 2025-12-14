"use client";

import { FormEvent, useState } from "react";
import { useEncryption } from "@/context/EncryptionContext";

export const KeyManager = ({ chatId }: { chatId: string }) => {
  const { hasKey, regenerateKey, exportKeyForChat, importKeyForChat } = useEncryption();
  const [importValue, setImportValue] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  if (!chatId) return null;

  const currentKey = exportKeyForChat(chatId);

  const onGenerate = async () => {
    await regenerateKey(chatId);
    setStatus("Generated new AES-GCM key. Share it securely before sending messages.");
  };

  const onCopy = async () => {
    if (!currentKey) return;
    await navigator.clipboard.writeText(currentKey);
    setStatus("Key copied to clipboard.");
  };

  const onImport = async (event: FormEvent) => {
    event.preventDefault();
    if (!importValue) return;
    await importKeyForChat(chatId, importValue);
    setImportValue("");
    setStatus("Key imported. Messages can now be decrypted.");
  };

  return (
    <div className="rounded-2xl border border-white/5 bg-white/5 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Key status</p>
          <p className="text-base font-semibold">
            {hasKey(chatId) ? "Key available" : "No key yet"}
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            onClick={onGenerate}
            className="rounded-full border border-sky-400/60 px-3 py-1 text-sky-100 hover:bg-sky-500/10"
          >
            Generate
          </button>
          <button
            onClick={onCopy}
            disabled={!currentKey}
            className="rounded-full border border-white/10 px-3 py-1 text-white/80 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Copy
          </button>
        </div>
      </div>
      {currentKey && (
        <p className="mt-2 truncate text-xs text-slate-400">{currentKey}</p>
      )}
      <form onSubmit={onImport} className="mt-4 flex gap-2">
        <input
          className="flex-1 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          placeholder="Paste base64 key to import"
          value={importValue}
          onChange={(event) => setImportValue(event.target.value)}
        />
        <button
          type="submit"
          className="rounded-xl bg-white/20 px-4 text-xs font-semibold uppercase tracking-[0.3em] text-white"
        >
          Import
        </button>
      </form>
      {status && <p className="mt-2 text-[11px] text-slate-400">{status}</p>}
    </div>
  );
};
