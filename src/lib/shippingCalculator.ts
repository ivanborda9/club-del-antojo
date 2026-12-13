import { getAllShippingRates, getDefaultShippingPrice } from "@/lib/db/queries";
import { getCurrentLocalDayOfWeek, getCurrentLocalTime, isWithinSchedule } from "@/lib/schedule";

export type ShippingQuote = { cost: number };

// Costo de envío del momento: solo según día y franja horaria (sin
// dirección ni distancia) — así se puede mostrar el total antes de que
// el cliente ponga sus datos. Si ninguna regla activa coincide con el
// día/hora actual, cae al envío por defecto. Nunca se confía en nada que
// mande el cliente: esto se recalcula siempre acá, tanto para la
// cotización como al crear el pedido.
export async function calculateShippingNow(): Promise<ShippingQuote> {
  const defaultPrice = await getDefaultShippingPrice();
  const rates = await getAllShippingRates();
  const today = getCurrentLocalDayOfWeek();
  const now = getCurrentLocalTime();

  const match = rates.find((rate) => {
    if (!rate.active) return false;
    const days = rate.daysOfWeek.split(",").map(Number);
    if (!days.includes(today)) return false;
    return isWithinSchedule(rate.startTime, rate.endTime, now);
  });

  return { cost: match ? match.price : defaultPrice };
}
