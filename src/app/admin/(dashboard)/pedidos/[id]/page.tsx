import { notFound } from "next/navigation";
import { getOrderWithItems, getRiderById } from "@/lib/db/queries";
import { buildWhatsappLink, formatPrice } from "@/config/site";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_METHOD_LABELS,
} from "@/lib/orderStatus";
import { formatArgentinaDateTime } from "@/lib/timezone";
import { DeleteOrderButton } from "@/components/admin/DeleteOrderButton";
import { changeOrderStatusAction, dispatchBySelfAction, releaseOrderAction } from "../actions";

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
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-zinc-800">{order.customerName}</p>
            <p className="text-sm text-zinc-500">{order.phone}</p>
          </div>
          <a
            href={buildWhatsappLink(
              order.phone,
              `Hola ${order.customerName}! Te escribimos de Club del Antojo por tu pedido.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.44 9.9-9.9 0-2.64-1.03-5.12-2.9-6.98A9.82 9.82 0 0 0 12.04 2zm0 1.67c2.19 0 4.25.85 5.8 2.4a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.23 8.27-8.23zm-3.87 4.65c-.17 0-.45.06-.69.32-.24.26-.9.88-.9 2.15 0 1.27.92 2.5 1.05 2.67.13.17 1.8 2.75 4.37 3.75.6.24 1.08.38 1.44.48.6.19 1.15.16 1.58.1.48-.07 1.48-.6 1.69-1.19.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29-.25-.13-1.48-.73-1.7-.81-.23-.08-.4-.13-.56.13-.17.26-.65.81-.8.98-.14.17-.3.19-.55.06-.26-.13-1.08-.4-2.06-1.27-.76-.68-1.27-1.51-1.42-1.77-.15-.26-.02-.4.11-.53.11-.11.26-.3.39-.44.13-.15.17-.26.26-.43.08-.17.04-.32-.02-.45-.06-.13-.56-1.36-.78-1.86-.2-.49-.4-.42-.56-.43h-.48z" />
            </svg>
            WhatsApp
          </a>
        </div>
        <p className="mt-2 text-sm text-zinc-500">{order.address}</p>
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
        ) : order.dispatchedBySelf ? (
          <div className="mt-1 flex items-center justify-between">
            <p className="text-sm text-zinc-600">🏠 Lo despachamos nosotros (sin repartidor)</p>
            <form action={releaseOrderAction}>
              <input type="hidden" name="id" value={order.id} />
              <button type="submit" className="text-sm text-red-600">
                Deshacer
              </button>
            </form>
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm text-zinc-500">
              Todavía nadie lo tomó. Aparece en el pool de /rider cuando el pedido
              está pagado.
            </p>
            {order.status === "pagado" && (
              <form action={dispatchBySelfAction} className="mt-2">
                <input type="hidden" name="id" value={order.id} />
                <button
                  type="submit"
                  className="rounded-full bg-zinc-800 px-3 py-1.5 text-xs font-bold text-white"
                >
                  📦 Lo despachamos nosotros
                </button>
              </form>
            )}
          </>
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
            <span>🚚 Envío</span>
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
