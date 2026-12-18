import { NextResponse } from "next/server";
import { getMobileAdminRole } from "@/lib/adminAuth";
import { listOrders } from "@/lib/db/queries";

export async function GET(request: Request): Promise<NextResponse> {
  const role = getMobileAdminRole(request);
  if (!role) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const status = new URL(request.url).searchParams.get("status") ?? undefined;
  const orders = await listOrders(status);
  return NextResponse.json({ orders });
}
