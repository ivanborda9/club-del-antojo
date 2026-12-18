import { NextResponse } from "next/server";
import { getMobileAdminRole } from "@/lib/adminAuth";
import { deleteAdminExpoPushTokenByToken, saveAdminExpoPushToken } from "@/lib/db/queries";

export async function POST(request: Request): Promise<NextResponse> {
  const role = getMobileAdminRole(request);
  if (!role) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const token = (body as { token?: unknown })?.token;
  if (typeof token !== "string" || !token) {
    return NextResponse.json({ error: "Falta el token." }, { status: 400 });
  }

  await saveAdminExpoPushToken({ role, token });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request): Promise<NextResponse> {
  const role = getMobileAdminRole(request);
  if (!role) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const token = (body as { token?: unknown })?.token;
  if (typeof token !== "string" || !token) {
    return NextResponse.json({ error: "Falta el token." }, { status: 400 });
  }

  await deleteAdminExpoPushTokenByToken(token);
  return NextResponse.json({ ok: true });
}
