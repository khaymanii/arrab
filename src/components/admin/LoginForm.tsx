"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Notice, inputClass, labelClass } from "./fields";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, next }),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string; next?: string };

      if (!response.ok) {
        setError(payload.error ?? "Could not sign in. Try again.");
        setPending(false);
        return;
      }

      router.replace(payload.next ?? "/admin");
      router.refresh();
    } catch {
      setError("The studio desk could not be reached. Check your connection.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      <label className="block">
        <span className={labelClass}>Studio password</span>
        <input
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          className={`${inputClass} mt-1.5`}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
        />
      </label>

      {error ? <Notice tone="error">{error}</Notice> : null}

      <button
        type="submit"
        disabled={pending}
        className="btn w-full disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Checking…" : "Enter the studio"}
      </button>

      <p className="text-center font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink-3">
        Authorised access only
      </p>
    </form>
  );
}
