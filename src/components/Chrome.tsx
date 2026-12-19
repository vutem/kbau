"use client";
import { useEffect, useRef, useState } from "react";
import { useContent } from "./ContentProvider";
import { cartCount, cartTotal, useCart } from "@/lib/cart";
import { nowInBrazil, openStatus } from "@/lib/hours";
import { brl } from "@/lib/format";
import { gsap, introDelay, scrollToId, stopScroll } from "./Motion";

export function Logo({ className = "" }: { className?: string }) {
  const { brand } = useContent();
  if (brand.logoUrl)
    return (
      <span className={`inline-flex items-center ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={brand.logoUrl} alt={brand.name} className="h-[1em] w-auto max-w-[6em] object-contain" />
      </span>
    );
  // logo em texto: o apóstrofo ganha a cor de destaque
  const parts = brand.shortName.toUpperCase().split(/['’]/);
  return (
    <span className={`display inline-flex items-baseline gap-[0.06em] ${className}`} aria-label={brand.name}>
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="text-flame">’</span>}
          {p}
        </span>
      ))}
    </span>
  );
}

/* ---------------- Preloader: o logo se monta como camadas de um burger ---------------- */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (introDelay() === 0) { setDone(true); return; }
    stopScroll(true);
    const ctx = gsap.context(() => {
      const c = { v: 0 };
      const tl = gsap.timeline({
        onComplete: () => { setDone(true); stopScroll(false); },
      });
      // contador escrito direto no DOM (sem re-render do React a cada quadro)
      tl.to(c, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => { if (counter.current) counter.current.textContent = String(Math.round(c.v)); } }, 0)
        .from(".pl-layer", { yPercent: -400, opacity: 0, duration: 0.45, ease: "bounce.out", stagger: 0.12 }, 0.05)
        .from(".pl-word", { yPercent: 110, duration: 0.6, ease: "power4.out" }, 0.7)
        .to(".pl-stack", { scale: 0.9, duration: 0.25 }, 1.2)
        .to(root.current, { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, 1.3);
    }, root);
    return () => { ctx.revert(); stopScroll(false); };
  }, []);

  if (done) return null;
  const layers = [
    { c: "#E89A3E", h: 26, r: "999px 999px 10px 10px" },
    { c: "#FFB321", h: 7, r: "3px" },
    { c: "#3B1A0C", h: 18, r: "10px" },
    { c: "#7FC243", h: 7, r: "6px" },
    { c: "#C9752A", h: 14, r: "6px 6px 14px 14px" },
  ];
  return (
    <div ref={root} className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-ink" role="status" aria-label="Carregando">
      <div className="pl-stack flex w-28 flex-col gap-1">
        {layers.map((l, i) => (
          <div key={i} className="pl-layer" style={{ background: l.c, height: l.h, borderRadius: l.r }} />
        ))}
      </div>
      <div className="overflow-hidden">
        <div className="pl-word"><Logo className="text-6xl md:text-8xl" /></div>
      </div>
      <div ref={counter} className="absolute bottom-8 right-8 display w-[3ch] text-right text-5xl text-flame tabular-nums">0</div>
      <div className="absolute bottom-10 left-8 text-sm text-muted">Acendendo a chapa…</div>
    </div>
  );
}

/* ---------------- Status aberto/fechado ---------------- */
export function useOpenStatus() {
  const { hours } = useContent();
  const [s, setS] = useState<ReturnType<typeof openStatus> | null>(null);
  useEffect(() => {
    setS(openStatus(hours));
    const id = setInterval(() => setS(openStatus(hours)), 30_000);
    return () => clearInterval(id);
  }, [hours]);
  return s;
}

export function StatusPill({ className = "" }: { className?: string }) {
  const s = useOpenStatus();
  if (!s) return <span className={`inline-block h-[30px] w-[190px] ${className}`} />;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border border-cream/15 px-3 py-1.5 text-xs ${className}`}>
      <span className={`relative inline-flex h-2 w-2 rounded-full ${s.open ? "bg-[#3DDC84]" : "bg-flame"}`}>
        {s.open && <span className="absolute inset-0 animate-ping rounded-full bg-[#3DDC84]" />}
      </span>
      {s.label}
    </span>
  );
}

/* ---------------- Banner de promoção + navegação ---------------- */
export function Nav() {
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mounted, setMounted] = useState(false);
  const content = useContent();
  const { promo } = content;
  const [promoText, setPromoText] = useState<string | null>(promo.active ? promo.fallbackText || null : null);

  useEffect(() => {
    const day = nowInBrazil().day;
    if (!promo.active) return setPromoText(null);
    setPromoText((promo.days.length === 0 || promo.days.includes(day) ? promo.text : promo.fallbackText) || null);
  }, [promo]);

  useEffect(() => {
    setMounted(true);
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const links = [
    ["#burgers", "Assinaturas"],
    ["#cardapio", "Cardápio"],
    ["#processo", "Processo"],
    ["#onde", "Onde estamos"],
  ];
  const count = mounted ? cartCount(lines, content) : 0;
  const go = (id: string) => { setMenu(false); scrollToId(id); };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {promoText && (
        <div className={`overflow-hidden bg-flame text-ink transition-[max-height] duration-500 ${scrolled ? "max-h-0" : "max-h-10"}`}>
          <p className="px-4 py-2 text-center text-xs font-semibold md:text-sm"><span className="mr-2 inline-block h-1.5 w-1.5 -translate-y-0.5 rounded-full bg-ink" />{promoText}</p>
        </div>
      )}
      <nav
        aria-label="Principal"
        className={`mx-auto flex items-center justify-between gap-4 px-5 transition-all duration-500 md:px-10 ${
          scrolled ? "bg-ink/70 py-3 backdrop-blur-xl" : "py-5"
        }`}
      >
        <a href="#topo" onClick={(e) => { e.preventDefault(); go("#topo"); }} className="text-3xl md:text-4xl" aria-label="K'bau Burguer, voltar ao início">
          <Logo />
        </a>
        <ul className="hidden items-center gap-8 text-sm text-cream/80 lg:flex">
          {links.map(([h, l]) => (
            <li key={h}>
              <a href={h} onClick={(e) => { e.preventDefault(); go(h); }} className="group relative py-2 hover:text-cream">
                {l}
                <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-flame transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <span className="hidden md:block"><StatusPill /></span>
          <button
            data-magnetic
            onClick={() => setOpen(true)}
            className="relative flex h-11 items-center gap-2 rounded-full bg-cream px-4 text-sm font-semibold text-ink transition-colors hover:bg-cheese"
            aria-label={`Abrir sacola, ${count} ${count === 1 ? "item" : "itens"}`}
          >
            <BagIcon />
            <span className="hidden sm:inline">{mounted && count ? brl(cartTotal(lines, content)) : "Sacola"}</span>
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-flame px-1 text-[11px] font-bold text-ink">{count}</span>
            )}
          </button>
          <button className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 lg:hidden" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Menu">
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-0.5 w-5 bg-cream transition-transform ${menu ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-cream transition-transform ${menu ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </nav>
      <div className={`fixed inset-0 -z-10 flex flex-col justify-center gap-2 bg-ink px-6 transition-[clip-path] duration-700 lg:hidden ${menu ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"}`}>
        {links.map(([h, l]) => (
          <a key={h} href={h} onClick={(e) => { e.preventDefault(); go(h); }} className="display text-6xl hover:text-flame">{l}</a>
        ))}
        <StatusPill className="mt-6 self-start" />
      </div>
    </header>
  );
}

export function BagIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
    </svg>
  );
}

export function WhatsIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z" />
    </svg>
  );
}

/** Botão flutuante do WhatsApp + barra de pedido fixa no mobile. */
export function FloatingActions() {
  const content = useContent();
  const { brand } = content;
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const count = mounted ? cartCount(lines, content) : 0;
  return (
    <>
      <a
        href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(`Olá, ${brand.shortName}! Quero fazer um pedido 🍔`)}`}
        target="_blank"
        rel="noopener noreferrer"
        data-magnetic
        className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-ink shadow-[0_10px_40px_-10px_#25D366] transition-transform hover:scale-110 md:bottom-8 md:right-8"
        aria-label="Falar no WhatsApp"
      >
        <WhatsIcon className="h-7 w-7" />
      </a>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cream/10 bg-ink/85 p-3 backdrop-blur-xl md:hidden" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
        <button
          onClick={() => (count ? setOpen(true) : scrollToId("#cardapio"))}
          className="flex h-12 w-full items-center justify-between rounded-full bg-flame px-5 font-semibold text-ink"
        >
          <span className="flex items-center gap-2"><BagIcon /> {count ? `Ver sacola (${count})` : "Pedir agora"}</span>
          <span>{count ? brl(cartTotal(lines, content)) : "Cardápio →"}</span>
        </button>
      </div>
    </>
  );
}
