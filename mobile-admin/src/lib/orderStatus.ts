// Mismos estados que src/lib/orderStatus.ts del sitio principal — se
// duplica acá porque esta es una app separada (Expo), sin acceso directo
// al código del sitio.
export const ORDER_STATUSES = [
  "pendiente_pago",
  "pagado",
  "en_camino",
  "entregado",
  "cancelado",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pendiente_pago: "Pendiente de pago",
  pagado: "Pagado",
  en_camino: "En camino",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, { bg: string; fg: string }> = {
  pendiente_pago: { bg: "#FFFBEB", fg: "#B45309" },
  pagado: { bg: "#ECFDF5", fg: "#047857" },
  en_camino: { bg: "#EEF2FF", fg: "#4338CA" },
  entregado: { bg: "#EFF6FF", fg: "#1D4ED8" },
  cancelado: { bg: "#F4F4F5", fg: "#71717A" },
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  mercadopago: "Mercado Pago",
  transferencia: "Transferencia",
  efectivo: "Efectivo (contra entrega)",
};

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}
