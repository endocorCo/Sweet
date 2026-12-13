import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/contact";

/** Botón fijo para escribir por WhatsApp desde cualquier página. */
export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink("Hola SWEET MAFIA, tengo una pregunta.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="meta fixed bottom-4 right-4 z-[54] flex h-12 items-center gap-2 bg-lime px-4 text-[12px] font-semibold text-ink shadow-[0_8px_30px_rgb(0_0_0/0.45)] transition-colors hover:bg-bone sm:bottom-6 sm:right-6"
    >
      <MessageCircle size={18} strokeWidth={2} />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
