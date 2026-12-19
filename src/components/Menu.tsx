"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Category, Product } from "@/data/site";
import { useContent } from "./ContentProvider";
import { cartTotal, lineUnit, useCart, validLines, whatsappOrderUrl } from "@/lib/cart";
import { brl } from "@/lib/format";
import BurgerArt, { ItemArt } from "./BurgerArt";
import { BagIcon, WhatsIcon } from "./Chrome";
import { gsap, stopScroll } from "./Motion";

export function ProductArt({ p, className = "" }: { p: Product; className?: string }) {
  if (p.image) return <img src={p.image} alt={p.name} className={`h-full w-full object-cover ${className}`} loading="lazy" />;
  if (p.layers) return <BurgerArt layers={p.layers} title={p.name} className={className} />;
  return <ItemArt category={p.category} className={className} />;
}

function Badge({ text }: { text: string }) {
  const tone = text === "Novo" ? "bg-cheese text-ink" : text === "Mais pedido" ? "bg-flame text-ink" : "bg-cream text-ink";
  return <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${tone}`}>{text}</span>;
}

/* ---------------- Cardápio com filtros ---------------- */
export function Menu() {
  const { products: allProducts, categories, texts } = useContent();
  const products = useMemo(() => allProducts.filter((p) => p.active !== false), [allProducts]);
  const [cat, setCat] = useState<Category | "todos">("todos");
  const [selected, setSelected] = useState<Product | null>(null);
  const add = useCart((s) => s.add);
  const list = useMemo(() => (cat === "todos" ? products : products.filter((p) => p.category === cat)), [cat, products]);
  const root = useRef<HTMLElement>(null);

  const productsRef = useRef(products);
  productsRef.current = products;
  useEffect(() => {
    const open = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const p = productsRef.current.find((x) => x.id === id);
      if (p) setSelected(p);
    };
    window.addEventListener("kbau:open-product", open);
    const ctx = gsap.context(() => {

    }, root);
    return () => { window.removeEventListener("kbau:open-product", open); ctx.revert(); };
  }, []);

  const quickAdd = (p: Product, el: HTMLElement) => {
    add({ productId: p.id, qty: 1, addons: [] });
    flyToBag(el);
  };

  return (
    <section id="cardapio" ref={root} className="relative bg-cream px-5 py-24 text-ink md:px-10 md:py-36">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2 className="menu-title display text-[clamp(3.5rem,10vw,9rem)]">
            <span className="block overflow-hidden pt-[0.14em]"><span className="block">{texts.menuTitle}</span></span>
          </h2>
          <p className="max-w-sm text-ink/70">
            {texts.menuText}
            {texts.menuNote && <span className="mt-2 block text-xs text-ink/70">{texts.menuNote}</span>}
          </p>
        </div>

        <div role="tablist" aria-label="Categorias" className="no-scrollbar -mx-5 mt-12 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {[{ id: "todos" as const, label: "Tudo" }, ...categories.filter((c) => products.some((p) => p.category === c.id))].map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => setCat(c.id)}
              className={`relative h-11 shrink-0 rounded-full px-5 text-sm font-semibold transition-colors ${cat === c.id ? "text-cream" : "text-ink hover:bg-ink/5"}`}
            >
              {cat === c.id && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative">{c.label}</span>
            </button>
          ))}
        </div>

        <motion.ul layout className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 30, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                className="group relative flex flex-col overflow-hidden rounded-[28px] bg-ink text-cream"
              >
                <button
                  data-cursor="Ver"
                  onClick={() => setSelected(p)}
                  className="burger-hover relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_65%,#3a1407,#0b0b0b_70%)] text-left"
                  aria-label={`Ver detalhes de ${p.name}`}
                >
                  <ProductArt p={p} className="h-[78%] w-auto transition-transform duration-700 group-hover:scale-105" />
                </button>
                {p.badge && <span className="pointer-events-none absolute left-4 top-4"><Badge text={p.badge} /></span>}
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="display text-3xl">{p.name}</h3>
                    <span className="display shrink-0 text-2xl text-cheese">{brl(p.price)}</span>
                  </div>
                  <p className="flex-1 text-sm text-cream/65">{p.description}</p>
                  <div className="flex gap-2 pt-2">
                    <button data-cursor="Pedir" onClick={(e) => quickAdd(p, e.currentTarget)} className="h-11 flex-1 rounded-full bg-flame text-sm font-semibold text-ink transition-colors hover:bg-cheese active:scale-95">
                      Adicionar
                    </button>
                    {(p.addons?.length || p.doneness) && (
                      <button onClick={() => setSelected(p)} className="h-11 rounded-full border border-cream/20 px-4 text-sm transition-colors hover:border-cream">
                        Personalizar
                      </button>
                    )}
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
      <ProductModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

/** Animação de "voar até a sacola" ao adicionar. */
function flyToBag(from: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = from.getBoundingClientRect();
  const dot = document.createElement("div");
  dot.className = "fixed z-[95] h-4 w-4 rounded-full bg-flame pointer-events-none";
  dot.style.left = `${r.left + r.width / 2}px`;
  dot.style.top = `${r.top}px`;
  document.body.appendChild(dot);
  const target = document.querySelector('[aria-label^="Abrir sacola"]')?.getBoundingClientRect();
  const tx = (target ? target.left + target.width / 2 : window.innerWidth - 40) - (r.left + r.width / 2);
  const ty = (target ? target.top + target.height / 2 : 30) - r.top;
  gsap.timeline({ onComplete: () => dot.remove() })
    .to(dot, { x: tx, duration: 0.7, ease: "power1.inOut" }, 0)
    .to(dot, { y: ty, duration: 0.7, ease: "back.in(1.6)" }, 0)
    .to(dot, { scale: 0.2, opacity: 0.4, duration: 0.2 }, 0.5);
  gsap.fromTo('[aria-label^="Abrir sacola"]', { scale: 1 }, { scale: 1.15, duration: 0.15, yoyo: true, repeat: 1, delay: 0.65 });
}

/* ---------------- Modal de produto ---------------- */
const donenessOptions = ["Mal passado", "Ao ponto", "Bem passado"];

function useModalBehaviour(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    stopScroll(true);
    const prev = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>("button,input,select,textarea")?.focus(), 50);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab" && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>("button,a[href],input,select,textarea")].filter((x) => !x.hasAttribute("disabled"));
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", key);
    return () => { clearTimeout(t); window.removeEventListener("keydown", key); stopScroll(false); prev?.focus?.(); };
  }, [open]);
  return ref;
}

function ProductModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { addons: allAddons } = useContent();
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const [qty, setQty] = useState(1);
  const [chosen, setChosen] = useState<string[]>([]);
  const [doneness, setDoneness] = useState("Ao ponto");
  const [note, setNote] = useState("");
  const ref = useModalBehaviour(!!product, onClose);

  useEffect(() => {
    setQty(1); setChosen([]); setDoneness("Ao ponto"); setNote("");
  }, [product]);

  const avail = product?.addons?.map((id) => allAddons.find((a) => a.id === id)!).filter(Boolean) ?? [];
  const unit = (product?.price ?? 0) + chosen.reduce((s, id) => s + (allAddons.find((a) => a.id === id)?.price ?? 0), 0);

  return (
    <AnimatePresence>
      {product && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pm-title"
            data-lenis-prevent
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="relative grid max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-t-[28px] bg-coal text-cream md:grid-cols-2 md:rounded-[28px]"
          >
            <div className="burger-hover relative flex min-h-64 items-center justify-center bg-[radial-gradient(circle_at_50%_60%,#4a1907,#0b0b0b_70%)] p-8 [--spread:6px]">
              <ProductArt p={product} className="h-64 w-auto md:h-96" />
              {product.badge && <span className="absolute left-5 top-5"><Badge text={product.badge} /></span>}
            </div>
            <div className="flex flex-col gap-6 p-6 md:p-10">
              <div>
                <h3 id="pm-title" className="display text-5xl">{product.name}</h3>
                <p className="mt-3 text-cream/70">{product.description}</p>
              </div>

              {product.doneness && (
                <fieldset>
                  <legend className="mb-3 text-sm font-semibold">Ponto da carne</legend>
                  <div className="flex flex-wrap gap-2">
                    {donenessOptions.map((d) => (
                      <label key={d} className={`cursor-pointer rounded-full border px-4 py-2.5 text-sm transition-colors ${doneness === d ? "border-flame bg-flame text-ink" : "border-cream/20 hover:border-cream/60"}`}>
                        <input type="radio" name="doneness" value={d} checked={doneness === d} onChange={() => setDoneness(d)} className="sr-only" />
                        {d}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {avail.length > 0 && (
                <fieldset>
                  <legend className="mb-3 text-sm font-semibold">Adicionais</legend>
                  <ul className="divide-y divide-cream/10 rounded-2xl border border-cream/10">
                    {avail.map((a) => {
                      const on = chosen.includes(a.id);
                      return (
                        <li key={a.id}>
                          <label className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-cream/5">
                            <span className="flex items-center gap-3">
                              <input type="checkbox" checked={on} onChange={() => setChosen((c) => (on ? c.filter((x) => x !== a.id) : [...c, a.id]))} className="h-5 w-5 accent-[#ff5a1f]" />
                              {a.name}
                            </span>
                            <span className="text-cream/60">+ {brl(a.price)}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </fieldset>
              )}

              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Observações</span>
                <textarea id="pm-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Ex.: sem cebola, maionese à parte" className="w-full rounded-2xl border border-cream/15 bg-transparent p-3 text-base placeholder:text-cream/35 focus:border-flame focus:outline-none" />
              </label>

              <div className="mt-auto flex items-center gap-3">
                <div className="flex h-14 items-center rounded-full border border-cream/20">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-14 w-12 text-xl" aria-label="Diminuir quantidade">−</button>
                  <span className="w-6 text-center tabular-nums" aria-live="polite">{qty}</span>
                  <button onClick={() => setQty((q) => q + 1)} className="h-14 w-12 text-xl" aria-label="Aumentar quantidade">+</button>
                </div>
                <button
                  onClick={() => {
                    add({ productId: product.id, qty, addons: chosen, doneness: product.doneness ? doneness : undefined, note: note.trim() || undefined });
                    onClose();
                    setTimeout(() => setOpen(true), 250);
                  }}
                  className="flex h-14 flex-1 items-center justify-between rounded-full bg-flame px-6 font-semibold text-ink transition-colors hover:bg-cheese"
                >
                  <span>Adicionar</span>
                  <span>{brl(unit * qty)}</span>
                </button>
              </div>
            </div>
            <button onClick={onClose} className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-ink/70 text-xl backdrop-blur" aria-label="Fechar">×</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Sacola (drawer) + checkout no WhatsApp ---------------- */
export function CartDrawer() {
  const content = useContent();
  const { brand, paymentMethods, products, addons: allAddons } = content;
  const { lines: rawLines, open, setOpen, inc, clear } = useCart();
  const lines = validLines(rawLines, content);
  const close = () => setOpen(false);
  const ref = useModalBehaviour(open, close);
  const [form, setForm] = useState({ name: "", mode: "entrega" as "entrega" | "retirada", address: "", payment: paymentMethods[0], change: "" });
  const [tried, setTried] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const subtotal = cartTotal(lines, content);
  const fee = form.mode === "entrega" ? brand.deliveryFee : 0;
  const valid = form.name.trim() && (form.mode === "retirada" || form.address.trim());
  const url = valid ? whatsappOrderUrl(lines, form, content) : undefined;

  if (!mounted) return null;
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[75]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
          <motion.aside
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label="Sua sacola"
            data-lenis-prevent
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 34 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-coal text-cream"
          >
            <div className="flex items-center justify-between border-b border-cream/10 p-5">
              <h2 className="display text-4xl">Sua sacola</h2>
              <button onClick={close} className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 text-xl" aria-label="Fechar sacola">×</button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <BagIcon className="h-12 w-12 text-cream/30" />
                <p className="display text-3xl">A sacola está com fome</p>
                <p className="text-sm text-cream/60">Escolha um burger no cardápio e ele aparece aqui.</p>
                <button onClick={close} className="mt-2 h-12 rounded-full bg-flame px-6 font-semibold text-ink">Ver cardápio</button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto">
                <ul className="divide-y divide-cream/10 px-5">
                  {lines.map((l) => {
                    const p = products.find((x) => x.id === l.productId);
                    if (!p) return null;
                    const extras = l.addons.map((id) => allAddons.find((a) => a.id === id)?.name).filter(Boolean);
                    return (
                      <li key={l.key} className="flex gap-4 py-4">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-ink"><ProductArt p={p} className="h-16 w-auto" /></div>
                        <div className="flex flex-1 flex-col gap-1 text-sm">
                          <div className="flex justify-between gap-2"><span className="font-semibold">{p.name}</span><span>{brl(lineUnit(l, content) * l.qty)}</span></div>
                          {l.doneness && <span className="text-cream/55">Ponto: {l.doneness}</span>}
                          {extras.length > 0 && <span className="text-cream/55">+ {extras.join(", ")}</span>}
                          {l.note && <span className="text-cream/55">Obs.: {l.note}</span>}
                          <div className="mt-1 flex h-9 w-fit items-center rounded-full border border-cream/20">
                            <button onClick={() => inc(l.key, -1)} className="h-9 w-9" aria-label={`Remover um ${p.name}`}>−</button>
                            <span className="w-5 text-center tabular-nums">{l.qty}</span>
                            <button onClick={() => inc(l.key, 1)} className="h-9 w-9" aria-label={`Adicionar um ${p.name}`}>+</button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <form className="flex flex-col gap-4 border-t border-cream/10 p-5" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid grid-cols-2 gap-2 rounded-full bg-ink p-1" role="radiogroup" aria-label="Entrega ou retirada">
                    {(["entrega", "retirada"] as const).map((m) => (
                      <button type="button" role="radio" aria-checked={form.mode === m} key={m} onClick={() => setForm({ ...form, mode: m })} className={`h-10 rounded-full text-sm font-semibold capitalize transition-colors ${form.mode === m ? "bg-cream text-ink" : "text-cream/70"}`}>
                        {m}
                      </button>
                    ))}
                  </div>
                  <Field label="Seu nome" id="ck-name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} error={tried && !form.name.trim()} autoComplete="name" />
                  {form.mode === "entrega" ? (
                    <Field label="Endereço completo" id="ck-address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} error={tried && !form.address.trim()} autoComplete="street-address" placeholder="Rua, número, bairro e referência" />
                  ) : (
                    <p className="text-sm text-cream/60">Retirada em {brand.address}.</p>
                  )}
                  <label className="block text-sm">
                    <span className="mb-1.5 block font-semibold">Pagamento</span>
                    <select id="ck-payment" value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })} className="h-12 w-full rounded-xl border border-cream/15 bg-ink px-3 text-base">
                      {paymentMethods.map((m) => <option key={m}>{m}</option>)}
                    </select>
                  </label>
                  {form.payment === "Dinheiro" && (
                    <Field label="Troco para quanto?" id="ck-change" value={form.change} onChange={(v) => setForm({ ...form, change: v })} placeholder="Ex.: R$ 100" />
                  )}
                </form>
              </div>
            )}

            {lines.length > 0 && (
              <div className="border-t border-cream/10 p-5">
                <dl className="mb-4 space-y-1 text-sm">
                  <div className="flex justify-between text-cream/70"><dt>Subtotal</dt><dd>{brl(subtotal)}</dd></div>
                  <div className="flex justify-between text-cream/70"><dt>{form.mode === "entrega" ? "Entrega" : "Retirada"}</dt><dd>{fee ? brl(fee) : "grátis"}</dd></div>
                  <div className="display flex justify-between pt-2 text-3xl"><dt>Total</dt><dd className="text-cheese">{brl(subtotal + fee)}</dd></div>
                </dl>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={!valid}
                  onClick={(e) => { if (!valid) { e.preventDefault(); setTried(true); } }}
                  className="flex h-14 items-center justify-center gap-2 rounded-full bg-[#25D366] font-semibold text-ink transition-transform active:scale-[0.98]"
                >
                  <WhatsIcon /> Finalizar no WhatsApp
                </a>
                {tried && !valid && <p className="mt-2 text-center text-xs text-flame" role="alert">Preencha nome{form.mode === "entrega" ? " e endereço" : ""} para enviar.</p>}
                <button onClick={clear} className="mt-3 w-full text-center text-xs text-cream/50 underline-offset-4 hover:underline">Esvaziar sacola</button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, id, value, onChange, error, placeholder, autoComplete }: { label: string; id: string; value: string; onChange: (v: string) => void; error?: boolean; placeholder?: string; autoComplete?: string }) {
  return (
    <label className="block text-sm" htmlFor={id}>
      <span className="mb-1.5 block font-semibold">{label}</span>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} aria-invalid={error || undefined} className={`h-12 w-full rounded-xl border bg-ink px-3 text-base placeholder:text-cream/35 focus:outline-none ${error ? "border-flame" : "border-cream/15 focus:border-flame"}`} />
    </label>
  );
}
