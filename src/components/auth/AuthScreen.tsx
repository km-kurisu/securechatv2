"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button, Input, Card, CardBody } from "@heroui/react";
import { Lock, Mail } from "lucide-react";

export const AuthScreen = () => {
  const { signInWithGoogle, signInWithEmail, registerWithEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "login") {
        await signInWithEmail(email, password);
      } else {
        await registerWithEmail(email, password, displayName);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  const toggleMode = () => {
    setMode((prev) => (prev === "login" ? "register" : "login"));
    setError(null);
  };

  const handleGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-6 py-24 bg-linear-to-br from-primary-500/10 via-background to-background">
      <Card className="w-full max-w-md glass-panel border border-gray-200 dark:border-gray-800">
        <CardBody className="p-10">
          <div className="mb-8 text-center">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-primary-500/10 p-4">
                <Lock className="h-8 w-8 text-primary-500 animate-pulse" />
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-linear-to-r from-primary-500 to-cyan-400 bg-clip-text text-transparent">
              SecureChat
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              End-to-End Encrypted Messaging
            </p>
          </div>

          <Button
            onClick={handleGoogle}
            variant="flat"
            className="mb-6 w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-medium"
            size="lg"
          >
            <span className="text-xl font-bold">G</span>
            Continue with Google
          </Button>

          <div className="mb-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
            <span className="text-xs uppercase tracking-wider text-gray-500">or use email</span>
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <Input
                placeholder="Display name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                variant="bordered"
                size="lg"
              />
            )}
            <Input
              placeholder="email@domain.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              variant="bordered"
              size="lg"
              startContent={<Mail className="h-4 w-4 text-gray-400" />}
            />
            <Input
              placeholder="Password"
              type="password"
              value={password}
              minLength={6}
              onChange={(e) => setPassword(e.target.value)}
              required
              variant="bordered"
              size="lg"
              startContent={<Lock className="h-4 w-4 text-gray-400" />}
            />
            {error && <p className="text-xs text-error">{error}</p>}
            <Button
              type="submit"
              disabled={busy}
              color="primary"
              className="w-full font-semibold"
              size="lg"
            >
              {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <Button
            type="button"
            onClick={toggleMode}
            variant="light"
            className="mt-6 w-full text-sm"
          >
            {mode === "login" ? "Need an account? Register" : "Have an account? Sign in"}
          </Button>
        </CardBody>
      </Card>
    </div>
  );
};
