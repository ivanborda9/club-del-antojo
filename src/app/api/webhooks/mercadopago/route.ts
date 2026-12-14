import { NextResponse } from "next/server";
import { finalizeMpPayment } from "@/lib/paymentSync";

// Mercado Pago notifica pagos acá. Puede mandar el id del pago por query
// string (?data.id=...&type=payment) o en el body, según la integración.
// Esta es la vía "de respaldo": la página de éxito del checkout ya intenta
// confirmar el pago apenas el cliente vuelve, así que para cuando llega
// este webhook el pedido puede que ya esté actualizado (no pasa nada,
// finalizeMpPayment no hace nada si ya no está pendiente).
export async function POST(request: Request) {
  if (!process.env.MP_ACCESS_TOKEN) return NextResponse.json({ ok: true });

  const url = new URL(request.url);
  let paymentId = url.searchParams.get("data.id") ?? url.searchParams.get("id");
  let topic = url.searchParams.get("type") ?? url.searchParams.get("topic");

  if (!paymentId) {
    try {
      const body = await request.json();
      paymentId = body?.data?.id ?? null;
      topic = body?.type ?? body?.action ?? topic;
    } catch {
      // sin body JSON válido
    }
  }

  if (topic && !topic.includes("payment")) {
    return NextResponse.json({ ok: true });
  }
  if (!paymentId) return NextResponse.json({ ok: true });

  try {
    await finalizeMpPayment(paymentId);
  } catch {
    // Mercado Pago reintenta notificaciones fallidas; no hace falta romper acá.
  }
  return NextResponse.json({ ok: true });
}
