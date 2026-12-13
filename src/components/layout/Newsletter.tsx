"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

/**
 * Newsletter de demostración. Para producción, envía el correo a tu proveedor
 * (Klaviyo, Mailchimp, Resend Audiences) desde una ruta /api/newsletter.
 */
export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setState("error");
      return;
    }
    setState("done");
  };

  if (state === "done") {
    return (
      <p className="flex items-center gap-2 border border-lime/40 px-4 py-4 text-[15px] text-lime" role="status">
        <Check size={16} /> Listo. Te avisaremos antes de cada lanzamiento (registro de demostración).
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="nl-email" className="sr-only">Correo electrónico</label>
      <div className="flex border-b border-bone/50 focus-within:border-bone">
        <input
          id="nl-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="tu@correo.com"
          aria-invalid={state === "error"}
          className="min-w-0 flex-1 bg-transparent py-3 text-[16px] outline-none placeholder:text-bone/30"
        />
        <button type="submit" className="meta flex items-center gap-2 pl-4 text-bone transition-colors hover:text-lime">
          Suscribirme <ArrowRight size={14} />
        </button>
      </div>
      {state === "error" && <p className="meta mt-2 text-danger" role="alert">Escribe un correo válido.</p>}
    </form>
  );
}
