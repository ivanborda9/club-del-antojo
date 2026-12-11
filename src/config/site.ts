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

export function buildWhatsappOrderLink(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encoded}`;
}
