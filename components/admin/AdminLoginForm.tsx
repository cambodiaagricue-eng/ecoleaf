"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error || "Unable to sign in.");
        return;
      }

      router.refresh();
    } catch {
      setError("Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-6">
      <div className="grid gap-5">
        <label className="grid gap-2">
          <span className="font-body text-xs uppercase tracking-[0.26em] text-muted-foreground">
            Username
          </span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="rounded-[1.2rem] border border-border bg-white/80 px-4 py-4 font-body text-sm text-foreground outline-none transition focus:border-gold"
            placeholder="Admin username"
            autoComplete="username"
          />
        </label>

        <label className="grid gap-2">
          <span className="font-body text-xs uppercase tracking-[0.26em] text-muted-foreground">
            Password
          </span>
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            className="rounded-[1.2rem] border border-border bg-white/80 px-4 py-4 font-body text-sm text-foreground outline-none transition focus:border-gold"
            placeholder="Admin password"
            autoComplete="current-password"
          />
        </label>
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center rounded-full bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] px-6 py-4 font-body text-xs uppercase tracking-[0.24em] text-accent-foreground transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? "Signing In..." : "Enter Dashboard"}
      </button>
    </form>
  );
}
