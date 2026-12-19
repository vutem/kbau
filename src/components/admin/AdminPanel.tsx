"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { defaultContent, LAYERS, withDefaults, type Layer, type Product, type SiteContent } from "@/data/site";
import { brl } from "@/lib/format";
import BurgerArt, { ItemArt } from "../BurgerArt";
import { DEMO_KEY } from "../ContentProvider";
import { Area, Card, Color, DangerButton, ImageField, Num, Select, Text, Toggle } from "./fields";

export type Mode = "server" | "demo";

const TABS = [
  { id: "cardapio", label: "Cardápio" },
  { id: "adicionais", label: "Adicionais" },
  { id: "marca", label: "Marca e logo" },
  { id: "contato", label: "Endereço e entrega" },
  { id: "horarios", label: "Horários" },
  { id: "promo", label: "Promoção" },
  { id: "textos", label: "Textos do site" },
  { id: "secoes", label: "Seções e fotos" },
  { id: "backup", label: "Backup" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const BADGES = ["", "Mais pedido", "Novo", "Da casa", "Promoção"];

const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "item";
const uid = (s: string) => `${slug(s)}-${Math.random().toString(36).slice(2, 6)}`;

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

export default function AdminPanel({ initial, mode, onExit }: { initial: SiteContent; mode: Mode; onExit?: () => void }) {
  const [content, setContent] = useState<SiteContent>(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [tab, setTab] = useState<Tab>("cardapio");
  const [status, setStatus] = useState<{ kind: "ok" | "err" | "busy"; text: string } | null>(null);
  const dirty = useMemo(() => JSON.stringify(content) !== saved, [content, saved]);

  const upd = useCallback((fn: (d: SiteContent) => void) => {
    setContent((c) => {
      const d = structuredClone(c);
      fn(d);
      return d;
    });
  }, []);

  const save = useCallback(async () => {
    setStatus({ kind: "busy", text: "Salvando…" });
    try {
      if (mode === "demo") {
        localStorage.setItem(DEMO_KEY, JSON.stringify(content));
        window.dispatchEvent(new CustomEvent("kbau:content", { detail: content }));
      } else {
        const r = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(content) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || `Erro ${r.status}`);
      }
      setSaved(JSON.stringify(content));
      setStatus({ kind: "ok", text: mode === "demo" ? "Salvo neste navegador (demonstração)" : "Salvo. O site já está atualizado." });
    } catch (e) {
      setStatus({ kind: "err", text: (e as Error).message || "Não foi possível salvar" });
    }
  }, [content, mode]);

  const upload = useCallback(
    async (b: Blob): Promise<string> => {
      if (mode === "demo") {
        return new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(r.result as string);
          r.onerror = () => rej(new Error("Falha ao ler a imagem"));
          r.readAsDataURL(b);
        });
      }
      const fd = new FormData();
      fd.append("file", b, `imagem.${b.type.split("/")[1] || "webp"}`);
      const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Falha ao enviar");
      return j.url as string;
    },
    [mode]
  );

  // Ctrl/Cmd+S salva; aviso ao sair com alterações não salvas
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty) save();
      }
    };
    const leave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("keydown", key);
    window.addEventListener("beforeunload", leave);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("beforeunload", leave);
    };
  }, [dirty, save]);

  useEffect(() => {
    if (status?.kind === "ok") {
      const t = setTimeout(() => setStatus(null), 4000);
      return () => clearTimeout(t);
    }
  }, [status]);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    location.reload();
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-cream" style={{ cursor: "auto" }}>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b0b0b]/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 md:px-6">
          <div className="mr-auto">
            <p className="display text-2xl leading-none">Painel {content.brand.shortName}</p>
            <p className="text-xs text-cream/55">
              {mode === "demo" ? "Demonstração: as alterações ficam salvas só neste navegador." : "Alterações aparecem no site assim que você salva."}
            </p>
          </div>
          <span aria-live="polite" className={`text-sm ${status?.kind === "err" ? "text-flame" : status?.kind === "ok" ? "text-[#3DDC84]" : "text-cream/60"}`}>
            {status?.text ?? (dirty ? "Alterações não salvas" : "Tudo salvo")}
          </span>
          {mode === "demo" ? (
            <button onClick={onExit} className="h-10 rounded-full border border-white/20 px-4 text-sm hover:border-cream">Voltar ao site</button>
          ) : (
            <>
              <a href="/" target="_blank" rel="noopener" className="flex h-10 items-center rounded-full border border-white/20 px-4 text-sm hover:border-cream">Ver site</a>
              <button onClick={logout} className="h-10 rounded-full px-3 text-sm text-cream/60 hover:text-cream">Sair</button>
            </>
          )}
          <button
            onClick={save}
            disabled={!dirty || status?.kind === "busy"}
            className="h-10 rounded-full bg-flame px-5 text-sm font-semibold text-ink transition-colors hover:bg-cheese disabled:cursor-not-allowed disabled:opacity-40"
          >
            Salvar alterações
          </button>
        </div>
        <nav aria-label="Seções do painel" className="no-scrollbar mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-4 pb-2 md:px-6">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`h-9 shrink-0 rounded-full px-4 text-sm transition-colors ${tab === t.id ? "bg-cream font-semibold text-ink" : "text-cream/70 hover:bg-white/5 hover:text-cream"}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-6 md:py-8">
        {tab === "cardapio" && <MenuTab c={content} upd={upd} upload={upload} />}
        {tab === "adicionais" && <AddonsTab c={content} upd={upd} />}
        {tab === "marca" && <BrandTab c={content} upd={upd} upload={upload} />}
        {tab === "contato" && <ContactTab c={content} upd={upd} />}
        {tab === "horarios" && <HoursTab c={content} upd={upd} />}
        {tab === "promo" && <PromoTab c={content} upd={upd} />}
        {tab === "textos" && <TextsTab c={content} upd={upd} />}
        {tab === "secoes" && <SectionsTab c={content} upd={upd} upload={upload} />}
        {tab === "backup" && <BackupTab c={content} setContent={setContent} />}
      </main>
    </div>
  );
}

type P = { c: SiteContent; upd: (fn: (d: SiteContent) => void) => void };
type PU = P & { upload: (b: Blob) => Promise<string> };

/* ---------------- Cardápio ---------------- */
function MenuTab({ c, upd, upload }: PU) {
  const [sel, setSel] = useState<string | null>(c.products[0]?.id ?? null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("todas");
  const idx = c.products.findIndex((p) => p.id === sel);
  const p = idx >= 0 ? c.products[idx] : null;
  const list = c.products
    .map((x, i) => ({ x, i }))
    .filter(({ x }) => (cat === "todas" || x.category === cat) && x.name.toLowerCase().includes(q.toLowerCase()));

  const add = () => {
    const id = uid("novo-item");
    upd((d) => {
      d.products.push({ id, name: "Novo item", category: cat !== "todas" ? cat : d.categories[0]?.id ?? "burgers", description: "", price: 0, active: true, layers: ["bun-bottom", "mayo", "patty", "cheese", "bun-top"], addons: [], highlights: [] });
    });
    setSel(id);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <Card
          title={`Itens (${c.products.length})`}
          actions={<button onClick={add} className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink hover:bg-cheese">+ Novo item</button>}
        >
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar item" aria-label="Buscar item" className="h-10 w-full rounded-xl border border-white/10 bg-[#0f0e0d] px-3 text-base focus:border-flame focus:outline-none" />
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {[{ id: "todas", label: "Todas" }, ...c.categories].map((k) => (
              <button key={k.id} onClick={() => setCat(k.id)} className={`h-8 shrink-0 rounded-full px-3 text-xs ${cat === k.id ? "bg-flame font-semibold text-ink" : "bg-white/5 text-cream/75"}`}>{k.label}</button>
            ))}
          </div>
          <ul className="-mx-2 flex max-h-[60vh] flex-col gap-1 overflow-y-auto px-2">
            {list.map(({ x, i }) => (
              <li key={x.id}>
                <div className={`flex items-center gap-3 rounded-xl px-2 py-2 ${x.id === sel ? "bg-white/10" : "hover:bg-white/5"}`}>
                  <button onClick={() => setSel(x.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <Thumb p={x} />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-sm font-semibold ${x.active === false ? "text-cream/40 line-through" : ""}`}>{x.name}</span>
                      <span className="block text-xs text-cream/55">{brl(x.price)} · {c.categories.find((k) => k.id === x.category)?.label ?? x.category}</span>
                    </span>
                  </button>
                  <span className="flex flex-col">
                    <button aria-label={`Subir ${x.name}`} onClick={() => upd((d) => move(d.products, i, -1))} className="px-1 text-xs text-cream/50 hover:text-cream">▲</button>
                    <button aria-label={`Descer ${x.name}`} onClick={() => upd((d) => move(d.products, i, 1))} className="px-1 text-xs text-cream/50 hover:text-cream">▼</button>
                  </span>
                </div>
              </li>
            ))}
            {list.length === 0 && <li className="px-2 py-6 text-center text-sm text-cream/50">Nenhum item encontrado.</li>}
          </ul>
        </Card>
        <CategoriesCard c={c} upd={upd} />
      </div>

      {p ? (
        <ProductEditor key={p.id} p={p} c={c} upload={upload} set={(fn) => upd((d) => fn(d.products[idx]))}
          onDuplicate={() => {
            const id = uid(p.name);
            upd((d) => d.products.splice(idx + 1, 0, { ...structuredClone(p), id, name: `${p.name} (cópia)` }));
            setSel(id);
          }}
          onDelete={() => {
            upd((d) => d.products.splice(idx, 1));
            setSel(c.products[idx + 1]?.id ?? c.products[idx - 1]?.id ?? null);
          }}
        />
      ) : (
        <Card><p className="py-10 text-center text-cream/60">Escolha um item na lista ou crie um novo.</p></Card>
      )}
    </div>
  );
}

function Thumb({ p }: { p: Product }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-black/50">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {p.image ? <img src={p.image} alt="" className="h-full w-full object-cover" /> : p.layers?.length ? <BurgerArt layers={p.layers} className="h-10 w-10" /> : <ItemArt category={p.category} className="h-9 w-9" />}
    </span>
  );
}

function ProductEditor({ p, c, set, upload, onDelete, onDuplicate }: { p: Product; c: SiteContent; set: (fn: (p: Product) => void) => void; upload: (b: Blob) => Promise<string>; onDelete: () => void; onDuplicate: () => void }) {
  const customBadge = !!p.badge && !BADGES.includes(p.badge);
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <Card
        title={p.name || "Sem nome"}
        actions={
          <div className="flex flex-wrap gap-2">
            <button onClick={onDuplicate} className="rounded-full border border-white/15 px-4 py-2 text-sm hover:border-cream">Duplicar</button>
            <DangerButton onConfirm={onDelete}>Excluir item</DangerButton>
          </div>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Text label="Nome" value={p.name} onChange={(v) => set((x) => { x.name = v; })} />
          <Num label="Preço" prefix="R$" value={p.price} onChange={(v) => set((x) => { x.price = v; })} />
          <Select label="Categoria" value={p.category} onChange={(v) => set((x) => { x.category = v; })} options={c.categories.map((k) => ({ value: k.id, label: k.label }))} />
          <div className="grid gap-2">
            <Select
              label="Selo"
              value={customBadge ? "__custom" : p.badge ?? ""}
              onChange={(v) => set((x) => { x.badge = v === "__custom" ? "Especial" : v || undefined; })}
              options={[...BADGES.map((b) => ({ value: b, label: b || "Sem selo" })), { value: "__custom", label: "Outro (escrever)" }]}
            />
            {customBadge && <Text label="Texto do selo" value={p.badge ?? ""} onChange={(v) => set((x) => { x.badge = v; })} />}
          </div>
        </div>
        <Area label="Descrição" value={p.description} onChange={(v) => set((x) => { x.description = v; })} />
        <div className="grid gap-3 md:grid-cols-3">
          <Toggle label="Visível no site" checked={p.active !== false} onChange={(v) => set((x) => { x.active = v; })} hint="Desligue para esconder sem apagar" />
          <Toggle label="Burger assinatura" checked={!!p.signature} onChange={(v) => set((x) => { x.signature = v; })} hint="Aparece no carrossel grande" />
          <Toggle label="Escolher ponto da carne" checked={!!p.doneness} onChange={(v) => set((x) => { x.doneness = v; })} />
        </div>
      </Card>

      <Card title="Imagem">
        <ImageField label="Foto do item" value={p.image ?? ""} onChange={(v) => set((x) => { x.image = v || undefined; })} upload={upload} hint="Com foto, ela substitui a ilustração. Ideal: fundo escuro, formato 4:3." />
        <LayerBuilder layers={p.layers ?? []} onChange={(l) => set((x) => { x.layers = l.length ? l : undefined; })} />
      </Card>

      {p.signature && (
        <Card title="Destaques no carrossel">
          {[0, 1, 2].map((i) => (
            <Text key={i} label={`Destaque ${i + 1}`} value={p.highlights?.[i] ?? ""} onChange={(v) => set((x) => { const h = [...(x.highlights ?? [])]; h[i] = v; x.highlights = h.filter((s, j) => s || j < i); })} />
          ))}
        </Card>
      )}

      <Card title="Adicionais disponíveis">
        {c.addons.length === 0 && <p className="text-sm text-cream/60">Cadastre adicionais na aba Adicionais.</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          {c.addons.map((a) => {
            const on = p.addons?.includes(a.id) ?? false;
            return (
              <label key={a.id} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0f0e0d] px-3 py-2.5 text-sm">
                <span className="flex items-center gap-3">
                  <input type="checkbox" checked={on} onChange={() => set((x) => { x.addons = on ? (x.addons ?? []).filter((i) => i !== a.id) : [...(x.addons ?? []), a.id]; })} className="h-5 w-5 accent-[#ff5a1f]" />
                  {a.name}
                </span>
                <span className="text-cream/55">+ {brl(a.price)}</span>
              </label>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function LayerBuilder({ layers, onChange }: { layers: Layer[]; onChange: (l: Layer[]) => void }) {
  const top = [...layers].map((l, i) => ({ l, i })).reverse();
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_240px]">
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-semibold">Ilustração do burger</p>
          <p className="text-xs text-cream/55">Usada quando não há foto. Monte de baixo para cima clicando nos ingredientes.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {LAYERS.map((L) => (
            <button key={L.id} type="button" onClick={() => onChange([...layers.filter((x) => x !== "bun-top"), L.id, ...(layers.includes("bun-top") && L.id !== "bun-top" ? (["bun-top"] as Layer[]) : [])])} className="rounded-full bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10">
              + {L.label}
            </button>
          ))}
        </div>
        <ol className="flex flex-col gap-1 text-sm" aria-label="Camadas, de cima para baixo">
          {top.map(({ l, i }) => (
            <li key={i} className="flex items-center justify-between rounded-lg bg-[#0f0e0d] px-3 py-1.5">
              <span>{LAYERS.find((x) => x.id === l)?.label ?? l}</span>
              <span className="flex gap-1">
                <button type="button" aria-label="Subir camada" onClick={() => { const n = [...layers]; move(n, i, 1); onChange(n); }} className="px-1.5 text-cream/50 hover:text-cream">▲</button>
                <button type="button" aria-label="Descer camada" onClick={() => { const n = [...layers]; move(n, i, -1); onChange(n); }} className="px-1.5 text-cream/50 hover:text-cream">▼</button>
                <button type="button" aria-label="Remover camada" onClick={() => onChange(layers.filter((_, j) => j !== i))} className="px-1.5 text-cream/50 hover:text-flame">×</button>
              </span>
            </li>
          ))}
          {!layers.length && <li className="text-xs text-cream/50">Sem camadas: itens como bebidas e porções usam um ícone próprio.</li>}
        </ol>
      </div>
      <div className="burger-hover flex items-center justify-center rounded-2xl bg-[radial-gradient(circle_at_50%_65%,#3a1407,#0b0b0b_70%)] p-4 [--spread:4px]">
        {layers.length ? <BurgerArt layers={layers} className="w-full" /> : <span className="text-xs text-cream/40">prévia</span>}
      </div>
    </div>
  );
}

function CategoriesCard({ c, upd }: P) {
  return (
    <Card title="Categorias" actions={<button onClick={() => upd((d) => d.categories.push({ id: uid("categoria"), label: "Nova categoria" }))} className="rounded-full border border-white/15 px-3 py-1.5 text-xs hover:border-cream">+ Categoria</button>}>
      <ul className="flex flex-col gap-2">
        {c.categories.map((k, i) => {
          const used = c.products.filter((p) => p.category === k.id).length;
          return (
            <li key={k.id} className="flex items-center gap-2">
              <input value={k.label} aria-label="Nome da categoria" onChange={(e) => upd((d) => { d.categories[i].label = e.target.value; })} className="h-10 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0f0e0d] px-3 text-base focus:border-flame focus:outline-none" />
              <span className="w-14 text-right text-xs text-cream/50">{used} {used === 1 ? "item" : "itens"}</span>
              <button aria-label="Subir" onClick={() => upd((d) => move(d.categories, i, -1))} className="px-1 text-xs text-cream/50">▲</button>
              <button aria-label="Descer" onClick={() => upd((d) => move(d.categories, i, 1))} className="px-1 text-xs text-cream/50">▼</button>
              <button aria-label={`Excluir ${k.label}`} disabled={used > 0} title={used ? "Mova ou exclua os itens desta categoria primeiro" : "Excluir"} onClick={() => upd((d) => d.categories.splice(i, 1))} className="px-1 text-cream/50 hover:text-flame disabled:opacity-30">×</button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ---------------- Adicionais ---------------- */
function AddonsTab({ c, upd }: P) {
  return (
    <div className="mx-auto max-w-3xl">
      <Card title="Adicionais" actions={<button onClick={() => upd((d) => d.addons.push({ id: uid("adicional"), name: "Novo adicional", price: 0 }))} className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink hover:bg-cheese">+ Adicional</button>}>
        <p className="text-sm text-cream/60">Depois de criar, marque em cada item do cardápio quais adicionais ele aceita.</p>
        {c.addons.map((a, i) => (
          <div key={a.id} className="grid items-end gap-3 rounded-xl border border-white/10 p-3 sm:grid-cols-[minmax(0,1fr)_140px_auto]">
            <Text label="Nome" value={a.name} onChange={(v) => upd((d) => { d.addons[i].name = v; })} />
            <Num label="Preço" prefix="R$" value={a.price} onChange={(v) => upd((d) => { d.addons[i].price = v; })} />
            <DangerButton onConfirm={() => upd((d) => { d.addons.splice(i, 1); d.products.forEach((p) => (p.addons = p.addons?.filter((x) => x !== a.id))); })} />
          </div>
        ))}
      </Card>
    </div>
  );
}

/* ---------------- Marca ---------------- */
function BrandTab({ c, upd, upload }: PU) {
  const b = c.brand;
  const set = (k: keyof SiteContent["brand"]) => (v: string) => upd((d) => { (d.brand as Record<string, unknown>)[k] = v; });
  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
      <Card title="Identidade">
        <Text label="Nome da hamburgueria" value={b.name} onChange={set("name")} />
        <Text label="Nome curto (vira o logo em texto)" value={b.shortName} onChange={set("shortName")} hint="O apóstrofo ganha a cor de destaque, como em K’bau" />
        <ImageField label="Logo" value={b.logoUrl} onChange={set("logoUrl")} upload={upload} max={800} contain hint="Use PNG com fundo transparente. Sem logo, o site mostra o nome curto em texto." />
        <Text label="Slogan do topo" value={b.slogan} onChange={set("slogan")} hint="Cada frase terminada em ponto vira uma linha" />
        <Text label="Frase da marca" value={b.tagline} onChange={set("tagline")} />
      </Card>
      <Card title="Cores">
        <Color label="Cor principal (botões e destaques)" value={c.theme.flame} onChange={(v) => upd((d) => { d.theme.flame = v; })} />
        <Color label="Cor de apoio (preços e selos)" value={c.theme.cheese} onChange={(v) => upd((d) => { d.theme.cheese = v; })} />
        <Color label="Fundo" value={c.theme.ink} onChange={(v) => upd((d) => { d.theme.ink = v; })} />
        <button onClick={() => upd((d) => { d.theme = { ...defaultContent.theme }; })} className="justify-self-start text-sm text-cream/60 underline-offset-4 hover:underline">Voltar às cores originais</button>
        <div className="flex gap-3 rounded-xl bg-[var(--prev-ink)] p-4" style={{ ["--prev-ink" as string]: c.theme.ink }}>
          <span className="rounded-full px-4 py-2 text-sm font-semibold text-black" style={{ background: c.theme.flame }}>Pedir agora</span>
          <span className="display text-2xl" style={{ color: c.theme.cheese }}>R$ 29,90</span>
        </div>
      </Card>
      <Card title="Redes e links">
        <Text label="Instagram (usuário, sem @)" value={b.instagram} onChange={set("instagram")} />
        <Text label="Link do Instagram" value={b.instagramUrl} onChange={set("instagramUrl")} />
        <Text label="Link do iFood" value={b.ifoodUrl} onChange={set("ifoodUrl")} hint="Deixe vazio para esconder" />
        <Text label="Endereço do site" value={b.siteUrl} onChange={set("siteUrl")} hint="Usado no Google e ao compartilhar o link" />
      </Card>
    </div>
  );
}

/* ---------------- Contato / entrega ---------------- */
function ContactTab({ c, upd }: P) {
  const b = c.brand;
  const set = (k: keyof SiteContent["brand"]) => (v: string) => upd((d) => { (d.brand as Record<string, unknown>)[k] = v; });
  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
      <Card title="WhatsApp">
        <Text label="Número para pedidos" value={b.whatsapp} onChange={(v) => set("whatsapp")(v.replace(/\D/g, ""))} hint="Só números, com 55 e DDD. Ex.: 5551997444629" />
        <Text label="Número como aparece no site" value={b.whatsappDisplay} onChange={set("whatsappDisplay")} />
      </Card>
      <Card title="Endereço">
        <Text label="Endereço curto" value={b.address} onChange={set("address")} />
        <Text label="Endereço completo" value={b.fullAddress} onChange={set("fullAddress")} />
        <div className="grid grid-cols-[minmax(0,1fr)_90px] gap-3">
          <Text label="Cidade" value={b.city} onChange={set("city")} />
          <Text label="UF" value={b.state} onChange={set("state")} />
        </div>
        <Text label="Link do Google Maps" value={b.mapsUrl} onChange={set("mapsUrl")} />
      </Card>
      <Card title="Entrega e pagamento">
        <Num label="Taxa de entrega" prefix="R$" value={b.deliveryFee} onChange={(v) => upd((d) => { d.brand.deliveryFee = v; })} hint="0 = entrega grátis" />
        <Area label="Bairros atendidos" value={b.deliveryArea} onChange={set("deliveryArea")} rows={2} />
        <Text label="Formas de pagamento" value={c.paymentMethods.join(", ")} onChange={(v) => upd((d) => { d.paymentMethods = v.split(",").map((s) => s.trim()).filter(Boolean); })} hint="Separe por vírgula" />
      </Card>
    </div>
  );
}

/* ---------------- Horários ---------------- */
function HoursTab({ c, upd }: P) {
  return (
    <div className="mx-auto max-w-3xl">
      <Card title="Horário de funcionamento">
        <p className="text-sm text-cream/60">Fechar depois da meia-noite funciona (ex.: 19:00 às 00:30). O site mostra “Aberto agora” pelo horário de Brasília.</p>
        {c.hours.map((h, i) => (
          <div key={h.day} className="grid items-center gap-3 rounded-xl border border-white/10 p-3 sm:grid-cols-[120px_1fr_1fr_auto]">
            <span className="font-semibold">{h.label}</span>
            <label className="flex items-center gap-2 text-sm">Abre <input type="time" disabled={h.closed} value={h.open} onChange={(e) => upd((d) => { d.hours[i].open = e.target.value; })} className="h-10 flex-1 rounded-lg border border-white/10 bg-[#0f0e0d] px-2 text-base disabled:opacity-40" /></label>
            <label className="flex items-center gap-2 text-sm">Fecha <input type="time" disabled={h.closed} value={h.close} onChange={(e) => upd((d) => { d.hours[i].close = e.target.value; })} className="h-10 flex-1 rounded-lg border border-white/10 bg-[#0f0e0d] px-2 text-base disabled:opacity-40" /></label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!h.closed} onChange={(e) => upd((d) => { d.hours[i].closed = e.target.checked; })} className="h-5 w-5 accent-[#ff5a1f]" /> Fechado</label>
          </div>
        ))}
        <button onClick={() => upd((d) => { const f = d.hours[0]; d.hours.forEach((h) => { h.open = f.open; h.close = f.close; h.closed = f.closed; }); })} className="justify-self-start text-sm text-cream/60 underline-offset-4 hover:underline">
          Copiar o horário de {c.hours[0]?.label.toLowerCase()} para todos os dias
        </button>
      </Card>
    </div>
  );
}

/* ---------------- Promoção ---------------- */
function PromoTab({ c, upd }: P) {
  const pr = c.promo;
  return (
    <div className="mx-auto max-w-3xl">
      <Card title="Faixa de promoção no topo do site">
        <Toggle label="Mostrar faixa de promoção" checked={pr.active} onChange={(v) => upd((d) => { d.promo.active = v; })} />
        <Text label="Promoção do dia" value={pr.text} onChange={(v) => upd((d) => { d.promo.text = v; })} />
        <div>
          <p className="mb-2 text-sm font-semibold">Dias em que a promoção aparece</p>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((d, i) => {
              const on = pr.days.includes(i);
              return (
                <button key={d} type="button" aria-pressed={on} onClick={() => upd((x) => { x.promo.days = on ? x.promo.days.filter((y) => y !== i) : [...x.promo.days, i].sort(); })} className={`h-10 w-14 rounded-full text-sm ${on ? "bg-flame font-semibold text-ink" : "bg-white/5 text-cream/75"}`}>
                  {d}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-cream/55">Nenhum dia marcado = aparece todos os dias.</p>
        </div>
        <Text label="Mensagem nos outros dias" value={pr.fallbackText} onChange={(v) => upd((d) => { d.promo.fallbackText = v; })} hint="Deixe vazio para não mostrar nada nos outros dias" />
      </Card>
    </div>
  );
}

/* ---------------- Textos ---------------- */
const TEXT_GROUPS: { title: string; fields: { k: keyof SiteContent["texts"]; label: string; area?: boolean; hint?: string }[] }[] = [
  { title: "Topo (hero)", fields: [
    { k: "heroKicker", label: "Linha acima do título" },
    { k: "heroText", label: "Texto de apresentação", area: true },
    { k: "heroCta1", label: "Botão principal" },
    { k: "heroCta2", label: "Botão secundário" },
  ] },
  { title: "Manifesto", fields: [
    { k: "manifesto", label: "Texto do manifesto", area: true },
    { k: "manifestoHighlights", label: "Palavras em destaque", hint: "Separe por vírgula" },
  ] },
  { title: "Burgers assinatura", fields: [
    { k: "signatureKicker", label: "Linha acima do título" },
    { k: "signatureTitle", label: "Título" },
    { k: "signatureText", label: "Texto", area: true },
  ] },
  { title: "Cardápio", fields: [
    { k: "menuTitle", label: "Título" },
    { k: "menuText", label: "Texto", area: true },
    { k: "menuNote", label: "Observação pequena", hint: "Deixe vazio para esconder" },
  ] },
  { title: "Processo", fields: [
    { k: "processKicker", label: "Linha acima do título" },
    { k: "processTitle", label: "Título" },
    { k: "processSubtitle", label: "Subtítulo (contorno)" },
  ] },
  { title: "Faixa laranja e localização", fields: [
    { k: "phrases", label: "Frases da faixa que corre", area: true, hint: "Separe por vírgula" },
    { k: "locationTitle", label: "Título da localização", hint: "Cada parte separada por vírgula vira uma linha" },
  ] },
  { title: "Chamada final e rodapé", fields: [
    { k: "ctaTitle", label: "Título" },
    { k: "ctaHighlight", label: "Palavra em destaque" },
    { k: "ctaText", label: "Texto", area: true },
    { k: "ctaButton", label: "Botão" },
    { k: "footerText", label: "Texto do rodapé" },
  ] },
];

function TextsTab({ c, upd }: P) {
  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
      {TEXT_GROUPS.map((g) => (
        <Card key={g.title} title={g.title}>
          {g.fields.map((f) =>
            f.area ? (
              <Area key={f.k} label={f.label} hint={f.hint} value={c.texts[f.k]} onChange={(v) => upd((d) => { d.texts[f.k] = v; })} rows={4} />
            ) : (
              <Text key={f.k} label={f.label} hint={f.hint} value={c.texts[f.k]} onChange={(v) => upd((d) => { d.texts[f.k] = v; })} />
            )
          )}
        </Card>
      ))}
    </div>
  );
}

/* ---------------- Seções ---------------- */
function ListCard<T>({ title, items, onAdd, render, onRemove, onMove, hint }: { title: string; items: T[]; onAdd: () => void; render: (it: T, i: number) => React.ReactNode; onRemove: (i: number) => void; onMove: (i: number, d: number) => void; hint?: string }) {
  return (
    <Card title={title} actions={<button onClick={onAdd} className="rounded-full border border-white/15 px-3 py-1.5 text-xs hover:border-cream">+ Adicionar</button>}>
      {hint && <p className="text-sm text-cream/60">{hint}</p>}
      {items.map((it, i) => (
        <div key={i} className="grid gap-3 rounded-xl border border-white/10 p-3">
          {render(it, i)}
          <div className="flex items-center justify-between">
            <span className="flex gap-1">
              <button onClick={() => onMove(i, -1)} className="rounded-full bg-white/5 px-3 py-1 text-xs">▲ Subir</button>
              <button onClick={() => onMove(i, 1)} className="rounded-full bg-white/5 px-3 py-1 text-xs">▼ Descer</button>
            </span>
            <DangerButton onConfirm={() => onRemove(i)}>Remover</DangerButton>
          </div>
        </div>
      ))}
      {!items.length && <p className="text-sm text-cream/50">Nada aqui ainda.</p>}
    </Card>
  );
}

function SectionsTab({ c, upd, upload }: PU) {
  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
      <ListCard title="Passos do processo" items={c.processSteps}
        onAdd={() => upd((d) => d.processSteps.push({ title: "Novo passo", text: "" }))}
        onRemove={(i) => upd((d) => d.processSteps.splice(i, 1))}
        onMove={(i, m) => upd((d) => move(d.processSteps, i, m))}
        render={(it, i) => (<>
          <Text label="Título" value={it.title} onChange={(v) => upd((d) => { d.processSteps[i].title = v; })} />
          <Area label="Texto" value={it.text} onChange={(v) => upd((d) => { d.processSteps[i].text = v; })} rows={2} />
        </>)} />
      <ListCard title="Números da faixa laranja" items={c.stats} hint="Use só números verdadeiros."
        onAdd={() => upd((d) => d.stats.push({ value: 0, label: "" }))}
        onRemove={(i) => upd((d) => d.stats.splice(i, 1))}
        onMove={(i, m) => upd((d) => move(d.stats, i, m))}
        render={(it, i) => (<div className="grid grid-cols-3 gap-3">
          <Text label="Antes" value={it.prefix ?? ""} onChange={(v) => upd((d) => { d.stats[i].prefix = v || undefined; })} placeholder="+" />
          <Num label="Número" step={1} value={it.value} onChange={(v) => upd((d) => { d.stats[i].value = v; })} />
          <Text label="Depois" value={it.suffix ?? ""} onChange={(v) => upd((d) => { d.stats[i].suffix = v || undefined; })} placeholder="%" />
          <div className="col-span-3"><Text label="Legenda" value={it.label} onChange={(v) => upd((d) => { d.stats[i].label = v; })} /></div>
        </div>)} />
      <ListCard title="Depoimentos de clientes" items={c.testimonials} hint="Só avaliações reais (Google, iFood, Instagram). A seção aparece quando houver pelo menos uma."
        onAdd={() => upd((d) => d.testimonials.push({ name: "", source: "Google", text: "" }))}
        onRemove={(i) => upd((d) => d.testimonials.splice(i, 1))}
        onMove={(i, m) => upd((d) => move(d.testimonials, i, m))}
        render={(it, i) => (<>
          <div className="grid grid-cols-2 gap-3">
            <Text label="Nome" value={it.name} onChange={(v) => upd((d) => { d.testimonials[i].name = v; })} />
            <Text label="Onde avaliou" value={it.source} onChange={(v) => upd((d) => { d.testimonials[i].source = v; })} />
          </div>
          <Area label="Avaliação" value={it.text} onChange={(v) => upd((d) => { d.testimonials[i].text = v; })} rows={2} />
        </>)} />
      <div className="lg:col-span-2">
        <ListCard title="Fotos da seção do Instagram" items={c.instagramPhotos} hint="Até 6 fotos. Sem fotos, o site mostra as ilustrações dos burgers."
          onAdd={() => upd((d) => d.instagramPhotos.push({ src: "", alt: "" }))}
          onRemove={(i) => upd((d) => d.instagramPhotos.splice(i, 1))}
          onMove={(i, m) => upd((d) => move(d.instagramPhotos, i, m))}
          render={(it, i) => (<div className="grid gap-3 md:grid-cols-2">
            <ImageField label="Foto" value={it.src} onChange={(v) => upd((d) => { d.instagramPhotos[i].src = v; })} upload={upload} max={1200} />
            <Text label="Descrição da foto" value={it.alt} onChange={(v) => upd((d) => { d.instagramPhotos[i].alt = v; })} hint="Para acessibilidade e Google" />
          </div>)} />
      </div>
    </div>
  );
}

/* ---------------- Backup ---------------- */
function BackupTab({ c, setContent }: { c: SiteContent; setContent: (c: SiteContent) => void }) {
  const [msg, setMsg] = useState("");
  const json = JSON.stringify(c, null, 2);
  const href = useMemo(() => URL.createObjectURL(new Blob([json], { type: "application/json" })), [json]);
  useEffect(() => () => URL.revokeObjectURL(href), [href]);
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <Card title="Baixar cópia de segurança">
        <p className="text-sm text-cream/60">Guarda todo o conteúdo do site (textos, cardápio, horários) em um arquivo.</p>
        <div className="flex flex-wrap gap-2">
          <a href={href} download={`kbau-backup-${new Date().toISOString().slice(0, 10)}.json`} className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink hover:bg-cheese">Baixar arquivo</a>
          <button onClick={() => navigator.clipboard.writeText(json).then(() => setMsg("Copiado"), () => setMsg("Não foi possível copiar"))} className="rounded-full border border-white/15 px-4 py-2 text-sm hover:border-cream">Copiar conteúdo</button>
        </div>
      </Card>
      <Card title="Restaurar">
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-semibold">Carregar arquivo de backup</span>
          <input type="file" accept="application/json,.json" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try {
              const data = JSON.parse(await f.text());
              if (!Array.isArray(data.products)) throw new Error();
              setContent(withDefaults(data));
              setMsg("Backup carregado. Confira e clique em Salvar alterações.");
            } catch {
              setMsg("Arquivo inválido.");
            }
            e.target.value = "";
          }} className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-cream file:px-4 file:py-2 file:font-semibold file:text-ink" />
        </label>
        <div className="flex items-center gap-3">
          <DangerButton onConfirm={() => { setContent(structuredClone(defaultContent)); setMsg("Conteúdo original carregado. Clique em Salvar alterações para aplicar."); }}>Voltar ao conteúdo original</DangerButton>
        </div>
      </Card>
      {msg && <p role="status" className="text-sm text-cheese">{msg}</p>}
    </div>
  );
}
