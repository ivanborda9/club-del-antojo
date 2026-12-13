// Datos editables del negocio. Cambiá estos valores por los reales cuando los tengas.
export const siteConfig = {
  name: "Club del Antojo",
  tagline: "Kiosco online con envío a domicilio",
  city: "Tu Ciudad",
  deliveryNote: "Hacemos envíos únicamente dentro de Tu Ciudad. No hay retiro en local.",
  whatsappNumber: "5492281526497",
  bank: {
    holderName: "Ornella Agustina Carbone",
    alias: "club.antojo",
    cbu: "0000003100143015480769",
  },
  currency: "ARS",
  locale: "es-AR",
  // Zona horaria usada para los horarios de disponibilidad de productos.
  timezone: "America/Argentina/Buenos_Aires",
};

export function formatPrice(value: number): string {
  return new Intl.NumberFormat(siteConfig.locale, {
    style: "currency",
    currency: siteConfig.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

// Arma un link de WhatsApp a cualquier número (el del negocio o el de un
// cliente), sin necesidad de agendar el contacto. El teléfono se
// normaliza a formato internacional (549 + área + número, como pide
// WhatsApp para Argentina): si ya viene con el 54 adelante se respeta tal
// cual, si no se lo agrega. Funciona bien con los números que carga el
// checkout (ej. "3411234567", sin 0 ni 15 — así se les pide ahí).
export function buildWhatsappLink(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, "");
  const withCountryCode = digits.startsWith("54") ? digits : `549${digits}`;
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${withCountryCode}${query}`;
}

export function buildWhatsappOrderLink(message: string): string {
  return buildWhatsappLink(siteConfig.whatsappNumber, message);
}
