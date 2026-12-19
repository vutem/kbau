import { NextResponse } from "next/server";
import { adminPassword, checkPassword, COOKIE, cookieOptions, createToken } from "@/lib/auth";
import { guard } from "@/lib/guard";

export async function POST(req: Request) {
  const blocked = await guard(req, { auth: false });
  if (blocked) return blocked;
  if (!adminPassword()) return NextResponse.json({ error: "Configure a variável ADMIN_PASSWORD no servidor para liberar o painel." }, { status: 503 });
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  if (!password || !checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 700)); // freia tentativas repetidas
    return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, createToken(), cookieOptions);
  return res;
}
