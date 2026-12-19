/**
 * Onde o conteúdo do painel fica salvo (só roda no servidor).
 * - Com BLOB_READ_WRITE_TOKEN (Vercel Blob): salva na nuvem da Vercel.
 * - Sem ele: salva em ./data/content.json e ./data/uploads (servidor próprio / VPS / local).
 */
import { promises as fs } from "fs";
import path from "path";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { defaultContent, withDefaults, type SiteContent } from "@/data/site";

const DATA_DIR = process.env.CONTENT_DIR || path.join(process.cwd(), "data");
const useBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;
const CONTENT_KEY = "kbau/content.json";

async function readContent(): Promise<SiteContent> {
  try {
    if (useBlob()) {
      const { list } = await import("@vercel/blob");
      const { blobs } = await list({ prefix: CONTENT_KEY, limit: 1 });
      if (!blobs[0]) return defaultContent;
      const res = await fetch(`${blobs[0].url}?v=${new Date(blobs[0].uploadedAt).getTime()}`, { cache: "no-store" });
      return withDefaults(await res.json());
    }
    const raw = await fs.readFile(path.join(DATA_DIR, "content.json"), "utf8");
    return withDefaults(JSON.parse(raw));
  } catch {
    return defaultContent;
  }
}

/** Conteúdo atual do site (em cache até a próxima gravação pelo painel). */
export const getContent = unstable_cache(readContent, ["kbau-content"], { tags: ["kbau-content"] });

/** Leitura sem cache, para o painel. */
export const getContentFresh = readContent;

export async function saveContent(c: SiteContent) {
  const data = JSON.stringify({ ...c, updatedAt: new Date().toISOString() }, null, 2);
  if (useBlob()) {
    const { put } = await import("@vercel/blob");
    await put(CONTENT_KEY, data, { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json", cacheControlMaxAge: 60 });
  } else {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const file = path.join(DATA_DIR, "content.json");
    // guarda a versão anterior como backup
    await fs.copyFile(file, path.join(DATA_DIR, "content.backup.json")).catch(() => {});
    await fs.writeFile(file, data, "utf8");
  }
  revalidateTag("kbau-content");
  revalidatePath("/", "layout");
}

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export async function saveUpload(file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Formato não suportado. Use JPG, PNG, WebP, GIF ou AVIF.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Imagem muito grande (máximo 5 MB).");
  const name = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  if (useBlob()) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`kbau/uploads/${name}`, file, { access: "public", contentType: file.type, addRandomSuffix: false });
    return blob.url;
  }
  const dir = path.join(DATA_DIR, "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/api/uploads/${name}`;
}

export async function readUpload(name: string) {
  if (!/^[a-z0-9-]+\.(jpg|png|webp|gif|avif)$/.test(name)) return null;
  try {
    const buf = await fs.readFile(path.join(DATA_DIR, "uploads", name));
    const type = Object.entries(IMAGE_TYPES).find(([, e]) => name.endsWith(`.${e}`))?.[0] ?? "application/octet-stream";
    return { buf, type };
  } catch {
    return null;
  }
}
