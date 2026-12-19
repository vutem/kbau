"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SiteContent } from "@/data/site";
import { brl } from "./format";

export type CartLine = {
  key: string;
  productId: string;
  qty: number;
  addons: string[];
  doneness?: string;
  note?: string;
};

type State = {
  lines: CartLine[];
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (l: Omit<CartLine, "key">) => void;
  inc: (key: string, d: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

export const useCart = create<State>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (l) =>
        set((s) => {
          const key = [l.productId, [...l.addons].sort().join("+"), l.doneness ?? "", l.note ?? ""].join("|");
          const found = s.lines.find((x) => x.key === key);
          if (found) return { lines: s.lines.map((x) => (x.key === key ? { ...x, qty: x.qty + l.qty } : x)) };
          return { lines: [...s.lines, { ...l, key }] };
        }),
      inc: (key, d) =>
        set((s) => ({
          lines: s.lines.map((x) => (x.key === key ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((x) => x.key !== key) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "kbau-cart", partialize: (s) => ({ lines: s.lines }) }
  )
);

type C = Pick<SiteContent, "products" | "addons">;

export const lineUnit = (l: CartLine, c: C) => {
  const p = c.products.find((x) => x.id === l.productId);
  const extra = l.addons.reduce((sum, id) => sum + (c.addons.find((a) => a.id === id)?.price ?? 0), 0);
  return (p?.price ?? 0) + extra;
};

/** Só conta itens que ainda existem no cardápio. */
export const validLines = (lines: CartLine[], c: C) => lines.filter((l) => c.products.some((p) => p.id === l.productId && p.active !== false));
export const cartTotal = (lines: CartLine[], c: C) => validLines(lines, c).reduce((s, l) => s + lineUnit(l, c) * l.qty, 0);
export const cartCount = (lines: CartLine[], c: C) => validLines(lines, c).reduce((s, l) => s + l.qty, 0);

export function whatsappOrderUrl(
  lines: CartLine[],
  info: { name: string; mode: "entrega" | "retirada"; address: string; payment: string; change?: string },
  c: SiteContent
) {
  const { brand } = c;
  lines = validLines(lines, c);
  const rows = lines.map((l) => {
    const p = c.products.find((x) => x.id === l.productId)!;
    const extras = l.addons.map((id) => c.addons.find((a) => a.id === id)?.name).filter(Boolean);
    let s = `• ${l.qty}x *${p.name}* — ${brl(lineUnit(l, c) * l.qty)}`;
    if (l.doneness) s += `\n   Ponto: ${l.doneness}`;
    if (extras.length) s += `\n   Adicionais: ${extras.join(", ")}`;
    if (l.note) s += `\n   Obs.: ${l.note}`;
    return s;
  });
  const subtotal = cartTotal(lines, c);
  const fee = info.mode === "entrega" ? brand.deliveryFee : 0;
  const msg = [
    `🍔 *Novo pedido — ${brand.name}*`,
    "",
    ...rows,
    "",
    `Subtotal: ${brl(subtotal)}`,
    info.mode === "entrega" ? `Entrega: ${fee ? brl(fee) : "grátis"}` : "Retirada no balcão",
    `*Total: ${brl(subtotal + fee)}*`,
    "",
    `Nome: ${info.name}`,
    info.mode === "entrega" ? `Endereço: ${info.address}` : `Retirada: ${brand.address}`,
    `Pagamento: ${info.payment}${info.change ? ` (troco para ${info.change})` : ""}`,
  ].join("\n");
  return `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(msg)}`;
}
