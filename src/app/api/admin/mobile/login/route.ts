import { NextResponse } from "next/server";
import { buildAdminToken, checkAdminCredentials } from "@/lib/adminAuth";

export async function POST(request: Request): Promise<NextResponse> {
  const body = await request.json().catch(() => null);
  const password = (body as { password?: unknown })?.password;
  if (typeof password !== "string" || !password) {
    return NextResponse.json({ error: "Falta la contraseña." }, { status: 400 });
  }

  const role = checkAdminCredentials(password);
  if (!role) {
    return NextResponse.json({ error: "Contraseña incorrecta." }, { status: 401 });
  }

  return NextResponse.json({ token: buildAdminToken(role), role });
}
