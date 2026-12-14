import { eq } from "drizzle-orm";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { db } from "@/lib/db/client";
import { orders } from "@/lib/db/schema";
import { cancelOrderAndRestoreStock } from "@/lib/checkout";
import { notifyAdminsOfNewOrder, notifyRidersOfNewOrder } from "@/lib/push";

// Confirma un pago de Mercado Pago por su id y, si el pedido todavía
// estaba pendiente, lo actualiza y avisa a repartidores/admin. Lo usan
// tanto el webhook (cuando Mercado Pago avisa solo, puede tardar) como la
// página de éxito del checkout (que se abre apenas el cliente paga, para
// no depender únicamente del webhook).
export async function finalizeMpPayment(paymentId: string): Promise<void> {
  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) return;

  const client = new MercadoPagoConfig({ accessToken });
  const payment = await new Payment(client).get({ id: paymentId });

  const orderId = payment.external_reference;
  if (!orderId) return;

  const existing = (await db.select().from(orders).where(eq(orders.id, orderId)).limit(1))[0];
  if (!existing || existing.status !== "pendiente_pago") return;

  if (payment.status === "approved") {
    await db
      .update(orders)
      .set({ status: "pagado", mpPaymentId: String(payment.id) })
      .where(eq(orders.id, orderId));
    await notifyRidersOfNewOrder();
    await notifyAdminsOfNewOrder();
  } else if (payment.status === "rejected" || payment.status === "cancelled") {
    await cancelOrderAndRestoreStock(orderId);
  }
}
