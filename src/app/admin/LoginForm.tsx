"use client";

import { useActionState } from "react";
import { login } from "./actions";
import { buttonClass } from "@/components/ui/ButtonLink";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-8 flex max-w-sm flex-col gap-3">
      <label htmlFor="admin-pass" className="meta text-smoke">Contraseña</label>
      <input id="admin-pass" name="password" type="password" autoComplete="current-password" required className="field" />
      {error && <p role="alert" className="meta text-danger">{error}</p>}
      <button type="submit" disabled={pending} className={buttonClass("solid", "justify-center disabled:opacity-60")}>
        {pending ? "Entrando" : "Entrar"}
      </button>
    </form>
  );
}
