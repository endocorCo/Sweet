/** Datos de contacto de la tienda. Cambia aquí el número y se actualiza en todo el sitio. */
export const WHATSAPP_NUMBER = "525548716039";
export const WHATSAPP_DISPLAY = "+52 55 4871 6039";

/** Liga de WhatsApp con un mensaje ya escrito (opcional). */
export const whatsappLink = (message?: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
