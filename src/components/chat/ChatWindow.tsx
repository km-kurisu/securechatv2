"use client";

import { MessageInput } from "@/components/chat/MessageInput";
import { MessageList } from "@/components/chat/MessageList";
import { KeyManager } from "@/components/chat/KeyManager";
import { useMessages } from "@/hooks/useMessages";
import { Button, Spinner } from "@heroui/react";
import { Settings, MoreVertical } from "lucide-react";

export const ChatWindow = ({
  chatId,
  chatName,
}: {
  chatId: string | null;
  chatName: string | null;
}) => {
  const { messages, isLoading, mutate } = useMessages(chatId ?? undefined);

  return (
    <section className="flex flex-1 flex-col bg-white dark:bg-gray-950">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 px-6 py-4 bg-gray-50 dark:bg-gray-900/50">
        <div className="flex-1">
          <h2 className="text-lg font-semibold">{chatName ?? "Select a chat"}</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {chatId ? "End-to-end encrypted" : "No active chat"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isLoading && <Spinner size="sm" />}
          <Button isIconOnly variant="light" size="sm" aria-label="Settings">
            <Settings className="h-5 w-5" />
          </Button>
          <Button isIconOnly variant="light" size="sm" aria-label="More options">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Key Manager */}
      {chatId && (
        <div className="border-b border-gray-200 dark:border-gray-800 p-4 bg-gray-50 dark:bg-gray-900/30">
          <KeyManager chatId={chatId} />
        </div>
      )}

      {/* Messages */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <MessageList chatId={chatId} messages={messages} />
      </div>

      {/* Message Input */}
      <MessageInput chatId={chatId} onMessageSent={() => mutate()} />
    </section>
  );
};
