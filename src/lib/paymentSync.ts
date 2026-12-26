import { and, eq } from "drizzle-orm";
import { createHash } from "node:crypto";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { db } from "@/lib/db/client";
import { orders } from "@/lib/db/schema";
import { cancelOrderAndRestoreStock } from "@/lib/checkout";
import {
  notifyAdminsOfNewOrder,
  notifyRidersOfNewOrder,
} from "@/lib/push";

async function sendMetaPurchase(
  orderId: string,
  total: number,
  phone: string
): Promise<void> {
  const token = process.env.META_ACCESS_TOKEN;
  const pixelId = process.env.META_PIXEL_ID;

  if (!token || !pixelId) return;

  try {
    let normalized = phone.replace(/\D/g, "");

    if (normalized.startsWith("00")) {
      normalized = normalized.slice(2);
    }

    if (normalized.length === 10) {
      normalized = "549" + normalized;
    }

    const hashedPhone = createHash("sha256")
      .update(normalized)
      .digest("hex");

    const response = await fetch(
      `https://graph.facebook.com/v23.0/${pixelId}/events`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          data: [
            {
              event_name: "Purchase",
              event_time: Math.floor(Date.now() / 1000),
              event_id: `purchase_${orderId}`,
              action_source: "website",
              event_source_url: "https://clubdelantojo.com",
              user_data: {
                ph: [hashedPhone],
              },
              custom_data: {
                currency: "ARS",
                value: total,
                order_id: orderId,
              },
            },
          ],
        }),
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!response.ok) {
      console.error("Meta Purchase:", response.status);
    }
  } catch {
    console.error("Error al enviar compra a Meta");
  }
}

export async function finalizeMpPayment(
  paymentId: string
): Promise<void> {
  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) return;

  const client = new MercadoPagoConfig({ accessToken });
  const payment = await new Payment(client).get({
    id: paymentId,
  });

  const orderId = payment.external_reference;
  if (!orderId) return;

  const existing = (
    await db.select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1)
  )[0];

  if (!existing || existing.status !== "pendiente_pago") return;

  if (payment.status === "approved") {
    const updated = await db
      .update(orders)
      .set({
        status: "pagado",
        mpPaymentId: String(payment.id),
      })
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.status, "pendiente_pago")
        )
      )
      .returning();

    if (updated.length === 0) return;

    await sendMetaPurchase(
      orderId,
      existing.total,
      existing.phone
    );

    await notifyRidersOfNewOrder();
    await notifyAdminsOfNewOrder();
  } else if (
    payment.status === "rejected" ||
    payment.status === "cancelled"
  ) {
    await cancelOrderAndRestoreStock(orderId);
  }
}
