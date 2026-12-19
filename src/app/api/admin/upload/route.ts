import { NextResponse } from "next/server";
import { guard } from "@/lib/guard";
import { saveUpload } from "@/lib/store";

export async function POST(req: Request) {
  const blocked = await guard(req);
  if (blocked) return blocked;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Nenhuma imagem enviada" }, { status: 400 });
  try {
    return NextResponse.json({ url: await saveUpload(file) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
