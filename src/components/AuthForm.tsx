"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/app/actions";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? signIn : signUp, {});
  const other = mode === "login" ? "/signup" : "/login";

  if (state.message) {
    return <p className="card p-6 text-center text-sm">{state.message} Click it to finish signing up.</p>;
  }

  return (
    <form action={action} className="card space-y-4 p-6">
      <input type="hidden" name="next" value={next} />
      {mode === "signup" && (
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Your name</span>
          <input name="full_name" required autoComplete="name" className="field" />
        </label>
      )}
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">E-mail</span>
        <input name="email" type="email" required autoComplete="email" className="field" />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Password</span>
        <input name="password" type="password" required minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "login" ? "current-password" : "new-password"} className="field" />
      </label>
      {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary w-full py-2.5">
        {pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
      </button>
      <p className="text-center text-sm text-muted">
        {mode === "login" ? "New here? " : "Have an account? "}
        <Link href={`${other}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-brand hover:underline">
          {mode === "login" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </form>
  );
}
