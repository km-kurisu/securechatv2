"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { generateSymmetricKey, importKeyFromBase64 } from "@/lib/encryption";

const STORAGE_KEY = "cryptchat.keys";

type StoredKey = {
  key: CryptoKey;
  base64: string;
};

type EncryptionContextValue = {
  hasKey: (chatId: string) => boolean;
  ensureKey: (chatId: string) => Promise<CryptoKey>;
  regenerateKey: (chatId: string) => Promise<{ key: CryptoKey; base64: string }>;
  importKeyForChat: (chatId: string, base64: string) => Promise<void>;
  exportKeyForChat: (chatId: string) => string | null;
  getKey: (chatId: string) => CryptoKey | null;
};

const EncryptionContext = createContext<EncryptionContextValue | null>(null);

export const EncryptionProvider = ({ children }: { children: React.ReactNode }) => {
  const [keys, setKeys] = useState<Record<string, StoredKey>>({});

  // Load keys from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const persisted = window.localStorage.getItem(STORAGE_KEY);
    if (!persisted) return;
    const parsed = JSON.parse(persisted) as Record<string, string>;
    const entries = Object.entries(parsed);
    if (!entries.length) return;

    (async () => {
      try {
        const resolvedEntries = await Promise.all(
          entries.map(async ([chatId, base64]) => ({
            chatId,
            key: await importKeyFromBase64(base64),
            base64,
          }))
        );
        setKeys(
          resolvedEntries.reduce<Record<string, StoredKey>>((acc, item) => {
            acc[item.chatId] = { key: item.key, base64: item.base64 };
            return acc;
          }, {})
        );
      } catch (error) {
        console.error("Failed to hydrate encryption keys", error);
      }
    })();
  }, []);

  // Persist keys when they change
  useEffect(() => {
    if (typeof window === "undefined") return;
    const serialized = Object.entries(keys).reduce<Record<string, string>>((acc, [chatId, value]) => {
      acc[chatId] = value.base64;
      return acc;
    }, {});
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
  }, [keys]);

  const setKeyForChat = useCallback((chatId: string, entry: StoredKey) => {
    setKeys((prev) => ({
      ...prev,
      [chatId]: entry,
    }));
  }, []);

  const ensureKey = useCallback(
    async (chatId: string) => {
      if (keys[chatId]) return keys[chatId].key;
      const generated = await generateSymmetricKey();
      setKeyForChat(chatId, { key: generated.key, base64: generated.base64 });
      return generated.key;
    },
    [keys, setKeyForChat]
  );

  const regenerateKey = useCallback(
    async (chatId: string) => {
      const generated = await generateSymmetricKey();
      setKeyForChat(chatId, { key: generated.key, base64: generated.base64 });
      return generated;
    },
    [setKeyForChat]
  );

  const importKeyForChat = useCallback(
    async (chatId: string, base64: string) => {
      const key = await importKeyFromBase64(base64.trim());
      setKeyForChat(chatId, { key, base64: base64.trim() });
    },
    [setKeyForChat]
  );

  const exportKeyForChat = useCallback(
    (chatId: string) => keys[chatId]?.base64 ?? null,
    [keys]
  );

  const hasKey = useCallback((chatId: string) => Boolean(keys[chatId]), [keys]);
  const getKey = useCallback((chatId: string) => keys[chatId]?.key ?? null, [keys]);

  const value = useMemo<EncryptionContextValue>(
    () => ({ hasKey, ensureKey, regenerateKey, importKeyForChat, exportKeyForChat, getKey }),
    [ensureKey, exportKeyForChat, getKey, hasKey, importKeyForChat, regenerateKey]
  );

  return <EncryptionContext.Provider value={value}>{children}</EncryptionContext.Provider>;
};

export const useEncryption = () => {
  const context = useContext(EncryptionContext);
  if (!context) {
    throw new Error("useEncryption must be used inside EncryptionProvider");
  }
  return context;
};
