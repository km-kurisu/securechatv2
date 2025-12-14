"use client";

import { useState } from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { EncryptionProvider } from "@/context/EncryptionContext";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { ChatWindow } from "@/components/chat/ChatWindow";

const ChatExperience = () => {
  const { user, loading } = useAuth();
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeChatName, setActiveChatName] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-400">
        Initializing secure context…
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="flex min-h-screen flex-col gap-6 px-4 py-10 lg:flex-row lg:px-10">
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
