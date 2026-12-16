"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  const input = "mt-1 block w-full rounded border border-line bg-surface px-2 py-1.5";
  return (
    <form action={action} className="mt-4 space-y-3 text-sm">
      <label className="block">
        Email
        <input name="email" type="email" autoComplete="username" required className={input} />
      </label>
      <label className="block">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      <label className="block">
        Authenticator code
        <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" required className={input} />
      </label>
      <button disabled={pending} className="w-full rounded bg-accent py-2 font-semibold text-on-accent disabled:opacity-60">
        {pending ? "Checking…" : "Sign in"}
      </button>
      <p role="status" className="text-accent">
        {state.message}
      </p>
    </form>
  );
}
