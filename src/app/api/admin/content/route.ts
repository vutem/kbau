import { NextResponse } from "next/server";
import { withDefaults, type SiteContent } from "@/data/site";
import { guard } from "@/lib/guard";
import { getContentFresh, saveContent } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = await guard(req);
  if (blocked) return blocked;
  return NextResponse.json(await getContentFresh());
}

export async function PUT(req: Request) {
  const blocked = await guard(req);
  if (blocked) return blocked;
  const body = (await req.json().catch(() => null)) as SiteContent | null;
  if (!body || typeof body !== "object" || !Array.isArray(body.products) || !body.brand) {
    return NextResponse.json({ error: "Conteúdo inválido" }, { status: 400 });
  }
  if (JSON.stringify(body).length > 2_000_000) {
    return NextResponse.json({ error: "Conteúdo grande demais. Envie as fotos pelo botão de imagem em vez de colar." }, { status: 413 });
  }
  try {
    await saveContent(withDefaults(body));
  } catch (e) {
    return NextResponse.json({ error: `Não foi possível salvar: ${(e as Error).message}` }, { status: 500 });
  }
  return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
}
