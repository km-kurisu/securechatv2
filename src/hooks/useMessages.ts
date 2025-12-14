"use client";

import useSWR from "swr";
import { useAuth } from "@/context/AuthContext";
import type { MessageRecord } from "@/types/chat";

const fetcher = async ([url, token]: [string, string]) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to load messages");
  }

  return (await response.json()) as { messages: MessageRecord[] };
};

export const useMessages = (chatId?: string) => {
  const { idToken } = useAuth();

  const { data, error, isLoading, mutate } = useSWR(
    chatId && idToken ? [`/api/messages?chatId=${chatId}`, idToken] : null,
    fetcher,
    { refreshInterval: 4000 }
  );

  return {
    messages: data?.messages ?? [],
    isLoading,
    error,
    mutate,
  };
};
