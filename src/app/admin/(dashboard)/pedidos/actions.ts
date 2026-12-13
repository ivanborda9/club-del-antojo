"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  deleteOrder,
  getOrderWithItems,
  markOrderDispatchedBySelf,
  releaseOrderFromRider,
  restoreStockForOrder,
  updateOrderStatus,
} from "@/lib/db/queries";
import { notifyAdminsOfNewOrder, notifyRidersOfNewOrder } from "@/lib/push";

const VALID_STATUSES = ["pendiente_pago", "pagado", "en_camino", "entregado", "cancelado"];

export async function changeOrderStatusAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !VALID_STATUSES.includes(status)) return;

  const current = await getOrderWithItems(id);
  if (!current) return;

  // Al cancelar (desde cualquier estado que no sea ya cancelado), devolvemos
  // el stock reservado para ese pedido.
  if (status === "cancelado" && current.order.status !== "cancelado") {
    await restoreStockForOrder(id);
  }

  await updateOrderStatus(id, status);
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${id}`);
  revalidatePath("/admin");

  // Si el admin lo marca como pagado a mano (ej. transferencia confirmada),
  // el pedido entra al pool de repartidores: hay que avisarles.
  if (status === "pagado" && current.order.status !== "pagado") {
    await notifyRidersOfNewOrder();
    await notifyAdminsOfNewOrder();
  }
}

// El negocio despacha el pedido directamente (sin repartidor): lo saca del
// pool de /rider igual que si lo hubiese tomado uno.
export async function dispatchBySelfAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const current = await getOrderWithItems(id);
  if (!current || current.order.status !== "pagado" || current.order.riderId) return;

  await markOrderDispatchedBySelf(id);
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${id}`);
  revalidatePath("/admin");
}

// Desasigna el repartidor y vuelve el pedido al pool ("pagado") para que
// otro repartidor lo pueda tomar.
export async function releaseOrderAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await releaseOrderFromRider(id);
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${id}`);
  await notifyRidersOfNewOrder();
}

export async function deleteOrderAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await deleteOrder(id);
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
  redirect("/admin/pedidos");
}
