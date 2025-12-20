"use client";

import { useState } from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { EncryptionProvider } from "@/context/EncryptionContext";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { Spinner } from "@heroui/react";

const ChatExperience = () => {
  const { user, loading } = useAuth();
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeChatName, setActiveChatName] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" color="primary" />
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Initializing secure context…
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <ChatSidebar
        activeChatId={activeChatId}
        onSelectChat={(chatId, chatName) => {
          setActiveChatId(chatId);
          setActiveChatName(chatName);
        }}
      />
      <ChatWindow chatId={activeChatId} chatName={activeChatName} />
    </div>
  );
};

export const AppRoot = () => (
  <AuthProvider>
    <EncryptionProvider>
      <ChatExperience />
    </EncryptionProvider>
  </AuthProvider>
);
