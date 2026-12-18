import { NextResponse } from "next/server";
import { getMobileAdminRole } from "@/lib/adminAuth";
import {
  getOrderWithItems,
  restoreStockForOrder,
  updateOrderStatus,
} from "@/lib/db/queries";
import { notifyAdminsOfNewOrder, notifyRidersOfNewOrder } from "@/lib/push";
import { ORDER_STATUSES } from "@/lib/orderStatus";

// Misma lógica que changeOrderStatusAction (panel web admin/pedidos/actions.ts):
// se mantiene acá en paralelo porque esta ruta no puede usar una server
// action (la app nativa llama por fetch con token, no por un <form>).
export async function POST(
  request: Request,
  context: RouteContext<"/api/admin/mobile/orders/[id]/status">
): Promise<NextResponse> {
  const role = getMobileAdminRole(request);
  if (!role) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const status = (body as { status?: unknown })?.status;
  if (typeof status !== "string" || !ORDER_STATUSES.includes(status as never)) {
    return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
  }

  const current = await getOrderWithItems(id);
  if (!current) {
    return NextResponse.json({ error: "Pedido no encontrado." }, { status: 404 });
  }

  if (status === "cancelado" && current.order.status !== "cancelado") {
    await restoreStockForOrder(id);
  }

  await updateOrderStatus(id, status);

  if (status === "pagado" && current.order.status !== "pagado") {
    await notifyRidersOfNewOrder();
    await notifyAdminsOfNewOrder();
  }

  return NextResponse.json({ ok: true });
}
