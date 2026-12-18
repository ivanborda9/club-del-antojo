// Mismo armado de link que buildWhatsappLink en src/config/site.ts del
// sitio principal (duplicado acá, ver orderStatus.ts).
export function buildWhatsappLink(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, "");
  const withCountryCode = digits.startsWith("54") ? digits : `549${digits}`;
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${withCountryCode}${query}`;
}
