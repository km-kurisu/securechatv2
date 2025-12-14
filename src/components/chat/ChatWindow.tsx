"use client";

import { MessageInput } from "@/components/chat/MessageInput";
import { MessageList } from "@/components/chat/MessageList";
import { KeyManager } from "@/components/chat/KeyManager";
import { useMessages } from "@/hooks/useMessages";

export const ChatWindow = ({
  chatId,
  chatName,
}: {
  chatId: string | null;
  chatName: string | null;
}) => {
  const { messages, isLoading, mutate } = useMessages(chatId ?? undefined);

  return (
    <section className="glass-panel flex flex-1 flex-col rounded-3xl p-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Active chat</p>
          <h2 className="text-2xl font-semibold">{chatName ?? "Select a chat"}</h2>
        </div>
        {isLoading && <span className="text-xs text-slate-500">Refreshing…</span>}
      </header>

      {chatId && (
        <div className="mt-4">
          <KeyManager chatId={chatId} />
        </div>
      )}

      <div className="mt-4 flex flex-1 flex-col">
        <MessageList chatId={chatId} messages={messages} />
      </div>

      <div className="mt-6 border-t border-white/5 pt-4">
        <MessageInput chatId={chatId} onMessageSent={() => mutate()} />
      </div>
    </section>
  );
};
