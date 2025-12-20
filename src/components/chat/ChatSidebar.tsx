"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useChats } from "@/hooks/useChats";
import { Button, Input, Card, CardBody, Avatar, Badge, Skeleton } from "@heroui/react";
import { LogOut, MessageSquare, Users } from "lucide-react";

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
    <aside className="flex h-screen w-72 flex-col border-r border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
      {/* Header with User Info */}
      <div className="border-b border-gray-200 dark:border-gray-800 p-4">
        <div className="flex items-center gap-3">
          <Avatar
            name={user?.displayName?.[0]?.toUpperCase() ?? "?"}
            size="md"
            className="bg-primary-500 text-white"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.displayName ?? "Encrypted user"}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate" title={user?.uid}>
              UID: {user?.uid.slice(0, 12)}...
            </p>
          </div>
          <Button
            isIconOnly
            variant="light"
            size="sm"
            onClick={() => logout()}
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* New Chat Section */}
      <div className="border-b border-gray-200 dark:border-gray-800 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <MessageSquare className="h-3 w-3" />
          New chat
        </h3>
        <form className="space-y-3" onSubmit={createChat}>
          <Input
            placeholder="Chat name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            variant="bordered"
            size="sm"
          />
          <Input
            placeholder="Member UIDs (comma separated)"
            value={members}
            onChange={(e) => setMembers(e.target.value)}
            variant="bordered"
            size="sm"
            startContent={<Users className="h-4 w-4 text-gray-400" />}
          />
          {error && <p className="text-xs text-error">{error}</p>}
          <Button
            type="submit"
            disabled={busy}
            color="primary"
            className="w-full text-xs font-semibold"
            size="sm"
          >
            {busy ? "Creating..." : "Create"}
          </Button>
        </form>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Share the AES key with members after creating the chat.
        </p>
      </div>

      {/* Chats List */}
      <div className="flex-1 overflow-y-auto p-4 sidebar-scroll">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Chats</h3>
          {isLoading && <Skeleton className="h-4 w-16 rounded" />}
        </div>
        <div className="space-y-2">
          {chats.map((chat) => (
            <Card
              key={chat.id}
              isPressable
              onPress={() => onSelectChat(chat.id, chat.name)}
              className={`transition-all ${
                activeChatId === chat.id
                  ? "border-l-3 border-l-primary-500 bg-primary-50 dark:bg-primary-900/20"
                  : "border-l-3 border-l-transparent hover:border-l-primary-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <CardBody className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{chat.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(chat.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {chat.member_uids.length > 1 && (
                    <Badge content={chat.member_uids.length} size="sm" color="primary">
                      <Users className="h-4 w-4 text-gray-400" />
                    </Badge>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {chat.member_uids.slice(0, 3).map((uid) => (
                    <span
                      key={uid}
                      className="rounded-full bg-gray-200 dark:bg-gray-700 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-300"
                    >
                      {uid === user?.uid ? "You" : uid.slice(0, 6)}
                    </span>
                  ))}
                  {chat.member_uids.length > 3 && (
                    <span className="rounded-full bg-gray-200 dark:bg-gray-700 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-300">
                      +{chat.member_uids.length - 3}
                    </span>
                  )}
                </div>
              </CardBody>
            </Card>
          ))}
          {!chats.length && !isLoading && (
            <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-8">
              No chats yet. Create one above to start.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
};
