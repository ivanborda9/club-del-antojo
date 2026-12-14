import { after } from "next/server";
import { CheckoutResult } from "@/components/CheckoutResult";
import { ClearCart } from "@/components/ClearCart";
import { finalizeMpPayment } from "@/lib/paymentSync";

// Mercado Pago redirige acá apenas aprueba el pago (antes de que llegue el
// webhook, que a veces tarda) y le agrega el id del pago a la URL — lo
// confirmamos ya mismo en vez de esperar solo al webhook, así al dueño/a
// le llega el aviso lo antes posible. Con `after()` esto corre recién
// después de mandarle la respuesta al cliente, para no demorarle ni un
// segundo el cartel de "pago aprobado".
export default async function CheckoutSuccessPage(props: PageProps<"/checkout/success">) {
  const searchParams = await props.searchParams;
  const paymentId =
    (typeof searchParams.payment_id === "string" && searchParams.payment_id) ||
    (typeof searchParams.collection_id === "string" && searchParams.collection_id) ||
    null;

  if (paymentId) {
    after(async () => {
      try {
        await finalizeMpPayment(paymentId);
      } catch {
        // Si esto falla, el webhook lo termina de resolver solo.
      }
    });
  }

  return (
    <>
      <ClearCart />
      <CheckoutResult
        emoji="✅"
        title="¡Pago aprobado!"
        message="Ya recibimos tu pedido y lo estamos preparando para el envío."
      />
    </>
  );
}
