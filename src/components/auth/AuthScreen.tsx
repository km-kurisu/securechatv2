"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";

const inputClass =
  "w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none";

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
    <div className="flex min-h-screen w-full items-center justify-center px-6 py-24">
      <div className="glass-panel w-full max-w-lg rounded-3xl border border-white/10 p-10">
        <div className="mb-8 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-sky-400">CryptChat</p>
          <h1 className="mt-2 text-3xl font-semibold">Zero-knowledge messaging</h1>
          <p className="mt-2 text-sm text-slate-400">
            Sign in with Google or email to start exchanging E2EE messages.
          </p>
        </div>

        <button
          onClick={handleGoogle}
          className="mb-6 flex w-full items-center justify-center gap-3 rounded-xl bg-white/90 px-4 py-3 text-sm font-medium text-slate-900 transition hover:bg-white"
        >
          <span className="text-base font-semibold">G</span>
          Continue with Google
        </button>

        <div className="mb-6 text-center text-xs uppercase tracking-[0.3em] text-slate-500">
          or use email
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <input
              className={inputClass}
              placeholder="Display name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              required
            />
          )}
          <input
            className={inputClass}
            placeholder="email@domain.com"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <input
            className={inputClass}
            placeholder="Password"
            type="password"
            value={password}
            minLength={6}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-sky-500 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        <button
          type="button"
          onClick={toggleMode}
          className="mt-6 w-full text-center text-xs font-semibold text-slate-400 hover:text-slate-200"
        >
          {mode === "login" ? "Need an account? Register" : "Have an account? Sign in"}
        </button>
      </div>
    </div>
  );
};
