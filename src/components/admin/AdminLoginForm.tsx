"use client";

import { useActionState } from "react";
import { adminLogin } from "@/lib/actions/admin";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState(adminLogin, undefined);
  return (
    <form action={action} className="space-y-4">
      <input name="email" type="email" required placeholder="Email" autoComplete="email" className="input" />
      <input name="password" type="password" required placeholder="Password" autoComplete="current-password" className="input" />
      {state?.error && <p className="text-sm text-burgundy-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">Sign in</button>
    </form>
  );
}
