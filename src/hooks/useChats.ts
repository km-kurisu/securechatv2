"use client";

import useSWR from "swr";
import { useAuth } from "@/context/AuthContext";
import type { ChatSummary } from "@/types/chat";

const fetcher = async ([url, token]: [string, string]) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to load chats");
  }

  return (await response.json()) as { chats: ChatSummary[] };
};

export const useChats = () => {
  const { idToken } = useAuth();

  const { data, error, isLoading, mutate } = useSWR(
    idToken ? ["/api/chats", idToken] : null,
    fetcher,
    { refreshInterval: 5000 }
  );

  return {
    chats: data?.chats ?? [],
    isLoading,
    error,
    mutate,
  };
};
