"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Something went wrong");
      return setBusy(false);
    }
    router.push(data.user.role === "admin" && !next ? "/admin" : safeNext);
    router.refresh();
  };

  return (
    <section className="mx-auto flex max-w-md flex-col px-4 pb-28 pt-12">
      <div className="glass rounded-[32px] p-7 sm:p-9">
        <h1 className="font-display text-3xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1.5 text-sm text-muted">{mode === "login" ? "Log in to check out and track orders." : "Save your orders and check out faster."}</p>
        <form onSubmit={submit} className="mt-6 flex flex-col gap-3.5">
          {mode === "register" && (
            <label className="text-[13px] font-semibold">Name<input name="name" required autoComplete="name" className="glass-input mt-1.5" /></label>
          )}
          <label className="text-[13px] font-semibold">Email<input name="email" type="email" required autoComplete="email" className="glass-input mt-1.5" /></label>
          <label className="text-[13px] font-semibold">
            Password
            <input name="password" type="password" required minLength={mode === "register" ? 8 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} className="glass-input mt-1.5" />
          </label>
          {error && <p role="alert" className="rounded-xl border border-red-400/50 bg-red-400/15 p-3 text-sm">{error}</p>}
          <button disabled={busy} className="btn mt-2">{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">
          {mode === "login" ? "New here? " : "Already have an account? "}
          <Link href={`/${mode === "login" ? "register" : "login"}${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-white underline">
            {mode === "login" ? "Create an account" : "Log in"}
          </Link>
        </p>
      </div>
    </section>
  );
}
