"use client";

import { useState } from "react";
import { Check } from "lucide-react";

/** Formulario de contacto demo. En producción, envíalo a /api/contact (Resend, SendGrid, etc.). */
export function ContactForm() {
  const [data, setData] = useState({ name: "", email: "", topic: "Pedido", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (data.name.trim().length < 2) err.name = "Escribe tu nombre.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) err.email = "Correo no válido.";
    if (data.message.trim().length < 10) err.message = "Cuéntanos un poco más (mínimo 10 caracteres).";
    setErrors(err);
    if (!Object.keys(err).length) setSent(true);
  };

  if (sent) {
    return (
      <p className="flex items-center gap-2 border border-lime/40 p-5 text-lime" role="status">
        <Check size={16} /> Mensaje registrado en modo demostración. En la versión en producción te responderíamos en menos de 24 horas.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="c-name" className="meta mb-2 block text-smoke">Nombre</label>
        <input id="c-name" className="field" value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} aria-invalid={!!errors.name} />
        {errors.name && <p className="meta mt-1.5 text-danger">{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="c-email" className="meta mb-2 block text-smoke">Correo</label>
        <input id="c-email" type="email" className="field" value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })} aria-invalid={!!errors.email} />
        {errors.email && <p className="meta mt-1.5 text-danger">{errors.email}</p>}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-topic" className="meta mb-2 block text-smoke">Tema</label>
        <select id="c-topic" className="field" value={data.topic} onChange={(e) => setData({ ...data, topic: e.target.value })}>
          {["Pedido", "Cambios y devoluciones", "Producto", "Colaboraciones", "Otro"].map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-msg" className="meta mb-2 block text-smoke">Mensaje</label>
        <textarea id="c-msg" rows={5} className="field resize-y" value={data.message} onChange={(e) => setData({ ...data, message: e.target.value })} aria-invalid={!!errors.message} />
        {errors.message && <p className="meta mt-1.5 text-danger">{errors.message}</p>}
      </div>
      <button type="submit" className="meta h-12 bg-bone text-ink transition-colors hover:bg-lime sm:col-span-2 sm:w-fit sm:px-10">Enviar mensaje</button>
    </form>
  );
}
