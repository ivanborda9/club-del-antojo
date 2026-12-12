import { notFound } from "next/navigation";
import { getOrderWithItems, getRiderById } from "@/lib/db/queries";
import { formatPrice } from "@/config/site";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_METHOD_LABELS,
} from "@/lib/orderStatus";
import { formatArgentinaDateTime } from "@/lib/timezone";
import { DeleteOrderButton } from "@/components/admin/DeleteOrderButton";
import { changeOrderStatusAction, releaseOrderAction } from "../actions";

export default async function OrderDetailPage(
  props: PageProps<"/admin/pedidos/[id]">
) {
  const { id } = await props.params;
  const data = await getOrderWithItems(id);
  if (!data) notFound();

  const { order, items } = data;
  const rider = order.riderId ? await getRiderById(order.riderId) : null;

  return (
    <div className="max-w-lg">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-zinc-900">Pedido</h1>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${ORDER_STATUS_STYLES[order.status]}`}
        >
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      {order.isBox && (
        <div className="mt-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4">
          <p className="text-sm font-extrabold text-emerald-800">
            🎁 Box para regalar — {order.boxSizeName}
          </p>
          <p className="mt-2 text-sm text-emerald-900">
            <span className="font-semibold">Destinatario del regalo:</span>{" "}
            {order.giftRecipientName}
          </p>
          {order.giftMessage && (
            <div className="mt-2 rounded-xl bg-white p-3">
              <p className="text-xs font-semibold text-zinc-500">Mensaje para la tarjeta</p>
              <p className="mt-1 text-sm italic text-zinc-700">&quot;{order.giftMessage}&quot;</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4">
        <p className="text-sm font-semibold text-zinc-800">{order.customerName}</p>
        <p className="text-sm text-zinc-500">{order.phone}</p>
        <p className="text-sm text-zinc-500">{order.address}</p>
        {order.notes && (
          <p className="mt-1 text-sm text-zinc-500">Notas: {order.notes}</p>
        )}
        <p className="mt-2 text-xs text-zinc-400">
          {PAYMENT_METHOD_LABELS[order.paymentMethod]} ·{" "}
          {formatArgentinaDateTime(order.createdAt)}
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4">
        <p className="text-sm font-semibold text-zinc-800">Repartidor</p>
        {rider ? (
          <div className="mt-1 flex items-center justify-between">
            <p className="text-sm text-zinc-600">
              🛵 {rider.name} · {rider.phone}
            </p>
            <form action={releaseOrderAction}>
              <input type="hidden" name="id" value={order.id} />
              <button type="submit" className="text-sm text-red-600">
                Liberar
              </button>
            </form>
          </div>
        ) : (
          <p className="mt-1 text-sm text-zinc-500">
            Todavía nadie lo tomó. Aparece en el pool de /rider cuando el pedido
            está pagado.
          </p>
        )}
      </div>

      <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4">
        <p className="text-sm font-semibold text-zinc-800">
          {order.isBox ? "Qué poner adentro del box" : "Productos"}
        </p>
        <ul className="mt-2 space-y-1 text-sm text-zinc-600">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>
                {item.quantity}x {item.productName}
                {item.variantName && (
                  <span className="text-zinc-400"> · {item.variantName}</span>
                )}
              </span>
              {!order.isBox && <span>{formatPrice(item.unitPrice * item.quantity)}</span>}
            </li>
          ))}
        </ul>
        {order.shippingCost > 0 && (
          <div className="mt-1 flex justify-between text-sm text-zinc-600">
            <span>
              🚚 Envío
              {order.shippingDistanceKm !== null &&
                ` (${order.shippingDistanceKm.toFixed(1)} km)`}
            </span>
            <span>{formatPrice(order.shippingCost)}</span>
          </div>
        )}
        <div className="mt-2 flex justify-between border-t border-zinc-100 pt-2 text-sm font-bold text-zinc-800">
          <span>{order.isBox ? `Total (box ${order.boxSizeName} + envío)` : "Total"}</span>
          <span>{formatPrice(order.total)}</span>
        </div>
        {order.isBox && (
          <p className="mt-1 text-xs text-zinc-400">
            Precio fijo del tamaño, no es la suma de los productos de arriba.
          </p>
        )}
      </div>

      <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4">
        <p className="mb-2 text-sm font-semibold text-zinc-800">Cambiar estado</p>
        <div className="flex flex-wrap gap-2">
          {ORDER_STATUSES.map((status) => (
            <form key={status} action={changeOrderStatusAction}>
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="status" value={status} />
              <button
                type="submit"
                disabled={order.status === status}
                className={`rounded-full px-3 py-1.5 text-xs font-medium disabled:opacity-40 ${ORDER_STATUS_STYLES[status]}`}
              >
                {ORDER_STATUS_LABELS[status]}
              </button>
            </form>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-400">
          Cancelar un pedido devuelve automáticamente el stock reservado.
        </p>
      </div>

      <div className="mt-4">
        <DeleteOrderButton id={order.id} customerName={order.customerName} />
        <p className="mt-2 text-center text-xs text-zinc-400">
          Para pedidos de prueba u otros que quieras sacar de la lista. Si no estaba
          cancelado, devuelve el stock reservado automáticamente.
        </p>
      </div>
    </div>
  );
}
