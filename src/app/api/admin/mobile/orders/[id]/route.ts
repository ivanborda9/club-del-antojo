import { NextResponse } from "next/server";
import { getMobileAdminRole } from "@/lib/adminAuth";
import { getOrderWithItems } from "@/lib/db/queries";

export async function GET(
  request: Request,
  context: RouteContext<"/api/admin/mobile/orders/[id]">
): Promise<NextResponse> {
  const role = getMobileAdminRole(request);
  if (!role) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const data = await getOrderWithItems(id);
  if (!data) {
    return NextResponse.json({ error: "Pedido no encontrado." }, { status: 404 });
  }

  return NextResponse.json(data);
}
