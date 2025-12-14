"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useChats } from "@/hooks/useChats";

const chipClass = "rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300";

type Props = {
  activeChatId: string | null;
  onSelectChat: (chatId: string, chatName: string) => void;
};

export const ChatSidebar = ({ activeChatId, onSelectChat }: Props) => {
  const { user, logout, idToken } = useAuth();
  const { chats, isLoading, mutate } = useChats();
  const [name, setName] = useState("");
  const [members, setMembers] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const createChat = async (event: FormEvent) => {
    event.preventDefault();
    if (!idToken) return;

    const memberUids = members
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (!memberUids.length) {
      setError("Add at least one member UID");
      return;
    }

    setBusy(true);
    setError(null);
    const response = await fetch("/api/chats", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ name, memberUids }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setError(payload.error ?? "Failed to create chat");
      setBusy(false);
      return;
    }

    setName("");
    setMembers("");
    setBusy(false);
    mutate();
  };

  return (
    <aside className="glass-panel sidebar-scroll flex w-full max-w-xs flex-col gap-6 rounded-3xl p-6 text-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-lg font-semibold">
          {user?.displayName?.[0]?.toUpperCase() ?? "?"}
        </div>
        <div className="flex-1">
          <p className="text-base font-semibold">{user?.displayName ?? "Encrypted user"}</p>
          <p className="text-xs text-slate-400 truncate" title={user?.uid}>
            UID: {user?.uid}
          </p>
        </div>
        <button
          onClick={() => logout()}
          className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 hover:border-slate-300"
        >
          Sign out
        </button>
      </div>

      <div>
        <h3 className="text-xs uppercase tracking-[0.3em] text-slate-500">New chat</h3>
        <form className="mt-3 space-y-3" onSubmit={createChat}>
          <input
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            placeholder="Chat name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <textarea
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            placeholder="Member UIDs, separated by commas"
            value={members}
            onChange={(event) => setMembers(event.target.value)}
            rows={2}
          />
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-sky-500 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:bg-sky-400 disabled:opacity-40"
          >
            {busy ? "Encrypting..." : "Create"}
          </button>
        </form>
        <p className="mt-2 text-xs text-slate-500">
          Share this chat&apos;s AES key with members out-of-band after creating it.
        </p>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
          <span>Chats</span>
          {isLoading && <span>Loading…</span>}
        </div>
        <div className="space-y-2">
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat.id, chat.name)}
              className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                activeChatId === chat.id
                  ? "border-sky-500 bg-sky-500/10"
                  : "border-white/5 bg-white/5 hover:border-sky-500/70"
              }`}
            >
              <p className="text-sm font-semibold">{chat.name}</p>
              <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">
                {new Date(chat.created_at).toLocaleDateString()}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {chat.member_uids.slice(0, 3).map((uid) => (
                  <span key={uid} className={chipClass}>
                    {uid === user?.uid ? "You" : uid.slice(0, 6)}
                  </span>
                ))}
                {chat.member_uids.length > 3 && (
                  <span className={chipClass}>+{chat.member_uids.length - 3}</span>
                )}
              </div>
            </button>
          ))}
          {!chats.length && !isLoading && (
            <p className="text-xs text-slate-500">
              No chats yet. Create one above and invite collaborators by UID.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
};
