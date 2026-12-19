import { readUpload } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const f = await readUpload((await params).name);
  if (!f) return new Response("Não encontrado", { status: 404 });
  return new Response(new Uint8Array(f.buf), {
    headers: { "Content-Type": f.type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
