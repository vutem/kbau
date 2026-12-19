import { NextResponse } from "next/server";
import { isAdmin } from "./auth";

/** Bloqueia pedidos de outros sites (CSRF) e exige sessão de admin. */
export async function guard(req: Request, { auth = true } = {}) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (req.method !== "GET" && origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: "Origem não permitida" }, { status: 403 });
  }
  if (auth && !(await isAdmin())) return NextResponse.json({ error: "Faça login novamente" }, { status: 401 });
  return null;
}
