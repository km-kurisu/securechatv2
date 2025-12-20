"use client";

import { FormEvent, useState } from "react";
import { useEncryption } from "@/context/EncryptionContext";
import { 
  Button, 
  Card, 
  CardBody, 
  Input, 
  Chip,
  Code
} from "@heroui/react";
import { Key, Copy, Download, Upload, RefreshCw, CheckCircle, XCircle } from "lucide-react";

export const KeyManager = ({ chatId }: { chatId: string }) => {
  const { hasKey, regenerateKey, exportKeyForChat, importKeyForChat } = useEncryption();
  const [importValue, setImportValue] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<"success" | "error" | null>(null);

  if (!chatId) return null;

  const currentKey = exportKeyForChat(chatId);

  const onGenerate = async () => {
    await regenerateKey(chatId);
    setStatus("Generated new AES-GCM key. Share it securely before sending messages.");
    setStatusType("success");
    setTimeout(() => setStatus(null), 5000);
  };

  const onCopy = async () => {
    if (!currentKey) return;
    await navigator.clipboard.writeText(currentKey);
    setStatus("Key copied to clipboard.");
    setStatusType("success");
    setTimeout(() => setStatus(null), 3000);
  };

  const onExport = () => {
    if (!currentKey) return;
    const blob = new Blob([currentKey], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chat-${chatId}-key.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Key exported successfully.");
    setStatusType("success");
    setTimeout(() => setStatus(null), 3000);
  };

  const onImport = async (event: FormEvent) => {
    event.preventDefault();
    if (!importValue) return;
    try {
      await importKeyForChat(chatId, importValue);
      setImportValue("");
      setStatus("Key imported. Messages can now be decrypted.");
      setStatusType("success");
      setTimeout(() => setStatus(null), 5000);
    } catch (error) {
      setStatus("Failed to import key. Please check the format.");
      setStatusType("error");
      setTimeout(() => setStatus(null), 5000);
    }
  };

  return (
    <Card className="border border-gray-200 dark:border-gray-800">
      <CardBody className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-primary-500" />
            <div>
              <h3 className="text-sm font-semibold">Encryption Key Manager</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Manage AES-GCM encryption keys for this chat
              </p>
            </div>
          </div>
          <Chip
            color={hasKey(chatId) ? "success" : "warning"}
            variant="flat"
            size="sm"
            startContent={hasKey(chatId) ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
          >
            {hasKey(chatId) ? "Key Available" : "No Key"}
          </Chip>
        </div>

        {/* Current Key Display */}
        {currentKey && (
          <div className="space-y-2">
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Current Key</label>
            <Code className="w-full break-all text-xs font-mono p-3 bg-gray-100 dark:bg-gray-800">
              {currentKey}
            </Code>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            color="primary"
            variant="flat"
            onClick={onGenerate}
            startContent={<RefreshCw className="h-4 w-4" />}
          >
            Generate New
          </Button>
          <Button
            size="sm"
            variant="flat"
            onClick={onCopy}
            disabled={!currentKey}
            startContent={<Copy className="h-4 w-4" />}
          >
            Copy
          </Button>
          <Button
            size="sm"
            variant="flat"
            onClick={onExport}
            disabled={!currentKey}
            startContent={<Download className="h-4 w-4" />}
          >
            Export
          </Button>
        </div>

        {/* Import Section */}
        <form onSubmit={onImport} className="space-y-2">
          <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Import Key</label>
          <div className="flex gap-2">
            <Input
              placeholder="Paste base64 key to import"
              value={importValue}
              onChange={(e) => setImportValue(e.target.value)}
              variant="bordered"
              size="sm"
              classNames={{
                input: "font-mono text-xs"
              }}
            />
            <Button
              type="submit"
              size="sm"
              color="primary"
              variant="flat"
              disabled={!importValue}
              startContent={<Upload className="h-4 w-4" />}
            >
              Import
            </Button>
          </div>
        </form>

        {/* Status Message */}
        {status && (
          <div
            className={`rounded-lg px-3 py-2 text-xs ${
              statusType === "success"
                ? "bg-success/10 border border-success/20 text-success"
                : "bg-error/10 border border-error/20 text-error"
            }`}
          >
            {status}
          </div>
        )}

        {/* Warning */}
        <div className="rounded-lg bg-warning/10 border border-warning/20 px-3 py-2">
          <p className="text-xs text-warning">
            <strong>Security Warning:</strong> Store encryption keys securely and share them only through 
            trusted channels. Anyone with the key can decrypt all messages in this chat.
          </p>
        </div>
      </CardBody>
    </Card>
  );
};
