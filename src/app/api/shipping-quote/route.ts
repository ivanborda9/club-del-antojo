import { NextResponse } from "next/server";
import { calculateShippingNow } from "@/lib/shippingCalculator";

// Cotización de envío para mostrar en la vidriera del checkout, sin
// necesitar la dirección (se calcula solo por día/franja horaria).
// Puramente informativo: el costo real siempre se recalcula de nuevo al
// crear el pedido.
export async function GET() {
  const quote = await calculateShippingNow();
  return NextResponse.json(quote);
}
