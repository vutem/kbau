"use client";
import { useEffect, useRef, useState } from "react";
import { DEMO, useContent } from "./ContentProvider";
import { brl } from "@/lib/format";
import BurgerArt from "./BurgerArt";
import { Logo, StatusPill, WhatsIcon, useOpenStatus } from "./Chrome";
import { gsap, ScrollTrigger, scrollToId } from "./Motion";
import { ProductArt } from "./Menu";

const openProduct = (id: string) => window.dispatchEvent(new CustomEvent("kbau:open-product", { detail: id }));
const reducedNow = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- 2. Manifesto ---------------- */
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function Manifesto() {
  const { texts, theme, products } = useContent();
  const hi = new Set(list(texts.manifestoHighlights).map(norm));
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedNow()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".mf-word", { color: "#77706a" }, { color: (_: number, el: HTMLElement) => el.dataset.c!, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ".mf-text", start: "top 80%", end: "bottom 45%", scrub: true } });
      gsap.fromTo(".mf-burger", { yPercent: 30, rotate: -12 }, { yPercent: -30, rotate: 8, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [texts.manifesto, texts.manifestoHighlights, theme.flame]);
  return (
    <section ref={root} className="relative overflow-hidden px-5 py-32 md:px-10 md:py-48" aria-labelledby="mf-title">
      <h2 id="mf-title" className="mb-10 text-sm text-ember">Manifesto</h2>
      <p className="mf-text display relative z-10 max-w-[1300px] text-[clamp(2.4rem,6.4vw,6.5rem)]">
        {texts.manifesto.split(/\s+/).map((w, i) => {
          const c = hi.has(norm(w)) ? theme.flame : "#f5ebdd";
          return <span key={`${i}-${w}`} className="mf-word" data-c={c} style={{ color: c }}>{w} </span>;
        })}
      </p>
      <div aria-hidden className="mf-burger pointer-events-none absolute -right-20 top-1/4 w-[46vw] max-w-[620px] opacity-25 md:opacity-40">
        <BurgerArt layers={(products.find((p) => p.layers?.length) ?? products[0])?.layers ?? ["bun-bottom", "patty", "cheese", "bun-top"]} />
      </div>
    </section>
  );
}

/* ---------------- 3. Burgers assinatura (scroll horizontal fixo) ---------------- */
export function Signature() {
  const { products, texts } = useContent();
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const sig = products.filter((p) => p.signature && p.active !== false && p.layers?.length);

  // carrossel nativo: rola de lado com dedo, trackpad, setas, botões ou arrastando com o mouse
  const slides = () => Array.from(track.current?.children ?? []) as HTMLElement[];
  const go = (i: number) => {
    const t = track.current;
    const el = slides()[Math.max(0, Math.min(sig.length - 1, i))];
    if (t && el) t.scrollTo({ left: el.offsetLeft - t.offsetLeft - parseFloat(getComputedStyle(t).paddingLeft), behavior: reducedNow() ? "auto" : "smooth" });
  };

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    const onScroll = () => {
      const x = t.scrollLeft + t.clientWidth / 3;
      const idx = slides().findIndex((el) => el.offsetLeft - t.offsetLeft + el.offsetWidth > x);
      setActive(idx < 0 ? sig.length - 1 : idx);
    };
    // arrastar com o mouse (no toque o navegador já faz isso)
    let down = false, startX = 0, startL = 0, moved = false;
    const pd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startL = t.scrollLeft;
      t.style.scrollSnapType = "none";
    };
    const pm = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      t.scrollLeft = startL - dx;
    };
    const pu = () => {
      if (!down) return;
      down = false;
      t.style.scrollSnapType = "";
      if (moved) go(Math.round(t.scrollLeft / (slides()[0]?.offsetWidth || 1)));
    };
    const click = (e: MouseEvent) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } };
    t.addEventListener("scroll", onScroll, { passive: true });
    t.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    t.addEventListener("click", click, true);
    return () => {
      t.removeEventListener("scroll", onScroll);
      t.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
      t.removeEventListener("click", click, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig.length]);

  if (!sig.length) return null;
  const words = texts.signatureTitle.split(" ");
  const hl = Math.floor(words.length / 2);

  return (
    <section id="burgers" className="relative overflow-hidden bg-coal py-24 md:py-32" aria-labelledby="sig-title">
      <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-8 px-5 md:flex-row md:items-end md:px-10">
        <div>
          <p className="text-sm text-ember">{texts.signatureKicker}</p>
          <h2 id="sig-title" className="display mt-4 text-[clamp(3.2rem,7vw,7rem)]">
            {words.map((w, i) => <span key={i} className={i === hl ? "text-flame" : ""}>{w} </span>)}
          </h2>
          <p className="mt-5 max-w-md text-cream/65">{texts.signatureText}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => go(active - 1)} disabled={active === 0} aria-label="Burger anterior" className="flex h-14 w-14 items-center justify-center rounded-full border border-cream/25 text-2xl transition-colors hover:border-cream hover:bg-cream hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-cream">←</button>
          <button onClick={() => go(active + 1)} disabled={active >= sig.length - 1} aria-label="Próximo burger" className="flex h-14 w-14 items-center justify-center rounded-full bg-flame text-2xl text-ink transition-colors hover:bg-cheese disabled:opacity-30">→</button>
        </div>
      </div>

      <div
        ref={track}
        tabIndex={0}
        role="region"
        aria-roledescription="carrossel"
        aria-label={texts.signatureKicker}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
        }}
        className="no-scrollbar mt-12 flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain scroll-smooth scroll-px-5 px-5 pb-4 md:scroll-px-10 active:cursor-grabbing md:gap-8 md:px-10"
      >
        {sig.map((p, i) => (
          <article
            key={p.id}
            aria-label={`${p.name}, ${i + 1} de ${sig.length}`}
            className="grid w-[86vw] max-w-[1100px] shrink-0 snap-start items-center gap-6 rounded-[32px] border border-cream/10 bg-[radial-gradient(circle_at_30%_60%,rgba(255,90,31,0.18),transparent_60%),#0f0d0c] p-6 select-none md:w-[78vw] md:grid-cols-2 md:gap-10 md:p-12"
          >
            <button data-cursor="Ver" onClick={() => openProduct(p.id)} className="burger-hover relative mx-auto w-full max-w-[460px]" aria-label={`Ver ${p.name}`}>
              <div aria-hidden className="absolute inset-[12%] rounded-full bg-flame/25 blur-3xl" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.image ? <img src={p.image} alt={p.name} draggable={false} className="relative aspect-[4/3] w-full rounded-3xl object-cover" /> : <BurgerArt layers={p.layers!} title={p.name} className="relative w-full" />}
            </button>
            <div className="min-w-0">
              <span className="text-sm text-cream/60 tabular-nums">{i + 1} de {sig.length}</span>
              <h3 className="display mt-2 break-words text-[clamp(2.8rem,5.5vw,5.5rem)]">{p.name}</h3>
              {!!p.highlights?.length && (
                <ul className="mt-5 space-y-2">
                  {p.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-3 text-cream/80"><span className="h-px w-6 shrink-0 bg-flame" />{h}</li>
                  ))}
                </ul>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <span className="display text-5xl text-cheese">{brl(p.price)}</span>
                <button data-cursor="Pedir" onClick={() => openProduct(p.id)} className="h-14 rounded-full bg-flame px-8 font-semibold text-ink transition-colors hover:bg-cheese">
                  Pedir esse
                </button>
              </div>
            </div>
          </article>
        ))}
        <div aria-hidden className="w-px shrink-0" />
      </div>

      <div className="mt-6 flex justify-center gap-2" aria-hidden>
        {sig.map((p, i) => (
          <button key={p.id} tabIndex={-1} onClick={() => go(i)} className={`h-2 rounded-full transition-all ${i === active ? "w-8 bg-flame" : "w-2 bg-cream/25"}`} />
        ))}
      </div>
    </section>
  );
}

/* ---------------- 5. Do fogo ao prato ---------------- */
export function Process() {
  const { processSteps, texts } = useContent();
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedNow()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".pr-line", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".pr-list", start: "top 60%", end: "bottom 60%", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".pr-step").forEach((el) => {
        gsap.fromTo(el, { x: 40 }, { x: 0, scrollTrigger: { trigger: el, start: "top 85%", end: "top 55%", scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section id="processo" ref={root} className="relative px-5 py-32 md:px-10 md:py-44" aria-labelledby="pr-title">
      <div className="mx-auto grid max-w-[1400px] gap-16 md:grid-cols-[1fr_1.3fr]">
        <div className="md:sticky md:top-28 md:self-start">
          <p className="text-sm text-ember">{texts.processKicker}</p>
          <h2 id="pr-title" className="display mt-4 text-[clamp(3.2rem,7vw,7rem)]">{texts.processTitle}<br /><span className="outline-text">{texts.processSubtitle}</span></h2>
          <div aria-hidden className="relative mt-12 hidden aspect-square max-w-md overflow-hidden rounded-[32px] bg-[radial-gradient(circle_at_50%_80%,#ff5a1f_0%,#5a1d06_35%,#0b0b0b_70%)] md:block">
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[repeating-linear-gradient(90deg,#1a1512_0_18px,#0b0b0b_18px_22px)] opacity-80" />
            <BurgerArt layers={["patty"]} className="absolute bottom-[38%] left-1/2 w-2/3 -translate-x-1/2" />
            <div className="absolute bottom-[52%] left-1/2 h-24 w-40 -translate-x-1/2 animate-pulse rounded-full bg-cream/10 blur-2xl" />
          </div>
        </div>
        <ol className="pr-list relative">
          <span aria-hidden className="absolute left-[11px] top-2 h-full w-px bg-cream/10" />
          <span aria-hidden className="pr-line absolute left-[11px] top-2 h-full w-px origin-top bg-flame" />
          {processSteps.map((s, i) => (
            <li key={s.title} className="pr-step relative pb-20 pl-14 last:pb-0">
              <span aria-hidden className="absolute left-0 top-3 flex h-6 w-6 items-center justify-center rounded-full border border-flame bg-ink"><span className="h-2 w-2 rounded-full bg-flame" /></span>
              <span className="text-sm text-cream/60">Passo {i + 1}</span>
              <h3 className="display mt-1 text-5xl md:text-7xl">{s.title}</h3>
              <p className="mt-4 max-w-md text-lg text-cream/70">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- 6. Prova social ---------------- */
function Counter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (reducedNow()) { el.textContent = `${prefix}${value}${suffix}`; return; }
    const o = { v: 0 };
    const fmt = (n: number) => `${prefix}${Math.round(n).toLocaleString("pt-BR")}${suffix}`;
    // IntersectionObserver: funciona mesmo quando o site está dentro de outra página
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      gsap.to(o, { v: value, duration: 1.8, ease: "power3.out", onUpdate: () => (el.textContent = fmt(o.v)) });
    }, { threshold: 0.3 });
    if (el.getBoundingClientRect().top < window.innerHeight) return; // já visível: mostra o número final
    el.textContent = fmt(0);
    io.observe(el);
    return () => io.disconnect();
  }, [value, prefix, suffix]);
  return <span ref={ref}>{prefix}{value}{suffix}</span>;
}

export function Proof() {
  const { stats, testimonials, texts } = useContent();
  const phrases = list(texts.phrases);
  return (
    <section className="relative overflow-hidden border-y border-cream/10 bg-flame py-20 text-ink md:py-28" aria-label="Números da casa">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 md:grid-cols-3 md:px-10">
        {stats.map((s) => (
          <div key={s.label}>
            <p className="display text-[clamp(5rem,11vw,10rem)]"><Counter value={s.value} prefix={s.prefix} suffix={s.suffix} /></p>
            <p className="mt-2 max-w-[16rem] font-semibold">{s.label}</p>
          </div>
        ))}
      </div>

      {testimonials.length > 0 && (
        <div className="mt-20 overflow-hidden" aria-label="Depoimentos">
          <div className="marquee gap-5 pr-5">
            {[...testimonials, ...testimonials].map((t, i) => (
              <figure key={i} aria-hidden={i >= testimonials.length} className="w-[340px] shrink-0 rounded-3xl bg-ink p-6 text-cream">
                <blockquote className="text-lg">“{t.text}”</blockquote>
                <figcaption className="mt-4 text-sm text-cream/60">{t.name} · {t.source}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      <div className="mt-20 overflow-hidden border-t border-ink/20 pt-10" aria-hidden>
        <div className="marquee">
          {[...phrases, ...phrases].map((p, i) => (
            <span key={i} className="display flex items-center whitespace-nowrap px-8 text-6xl md:text-8xl">
              {p}
              <span className="ml-16 inline-block h-4 w-4 rotate-45 bg-ink" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 7. Instagram ---------------- */
export function Insta() {
  const { products, instagramPhotos, brand } = useContent();
  const burgers = products.filter((p) => p.active !== false && (p.layers?.length || p.image)).slice(0, 6);
  const bgs = ["#2a0f05", "#ff5a1f", "#1d1a17", "#ffb321", "#3b1a0c", "#f5ebdd"];
  const tiles = instagramPhotos.length ? instagramPhotos.slice(0, 6) : burgers;
  return (
    <section className="px-5 py-32 md:px-10 md:py-40" aria-labelledby="ig-title">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id="ig-title" className="display text-[clamp(3rem,8vw,7.5rem)]">@{brand.instagram}</h2>
          <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" data-magnetic className="h-14 self-start rounded-full border border-cream/30 px-8 font-semibold leading-[3.5rem] transition-colors hover:bg-cream hover:text-ink md:self-auto">
            Seguir no Instagram
          </a>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {tiles.map((t, i) => (
            <li key={i}>
              <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" data-cursor="Ver" className="burger-hover group relative block aspect-square overflow-hidden rounded-3xl" style={{ background: bgs[i % bgs.length] }} aria-label={`Ver post no Instagram ${i + 1}`}>
                {"src" in t ? (
                  <img src={t.src} alt={t.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="flex h-full items-center justify-center p-6 transition-transform duration-700 group-hover:scale-110 group-hover:rotate-3">
                    <ProductArt p={t} className="w-[85%]" />
                  </div>
                )}
                <span className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <span className="font-semibold text-cream">Ver no Instagram →</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- 8. Localização ---------------- */
function MapArt() {
  const { brand } = useContent();
  return (
    <svg viewBox="0 0 600 460" className="h-full w-full" role="img" aria-label={`Mapa ilustrado: ${brand.fullAddress}`}>
      <rect width="600" height="460" fill="#141210" />
      <g stroke="#2a2420" strokeWidth="2" fill="none">
        {Array.from({ length: 14 }).map((_, i) => <path key={`h${i}`} d={`M0 ${i * 36 + 10} Q300 ${i * 36 + (i % 2 ? 24 : -6)} 600 ${i * 36 + 14}`} />)}
        {Array.from({ length: 16 }).map((_, i) => <path key={`v${i}`} d={`M${i * 40 + 6} 0 L${i * 40 + 30} 460`} />)}
      </g>
      <path d="M-10 300 C150 260 260 330 380 250 S560 170 620 190" stroke="#3a312b" strokeWidth="18" fill="none" />
      <path d="M-10 300 C150 260 260 330 380 250 S560 170 620 190" stroke="#ff5a1f" strokeWidth="3" fill="none" strokeDasharray="10 12" opacity="0.8" />
      <text x="430" y="200" fill="#a89c8d" fontSize="15" fontFamily="sans-serif" transform="rotate(-14 430 200)">Av. Brasil</text>
      <path d="M120 0 C160 120 90 260 140 460" stroke="#2e3a2a" strokeWidth="26" fill="none" opacity="0.6" />
      <g transform="translate(330 262)">
        <circle r="46" fill="#ff5a1f" opacity="0.15"><animate attributeName="r" values="20;60;20" dur="2.6s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.35;0;0.35" dur="2.6s" repeatCount="indefinite" /></circle>
        <path d="M0 0 C-22 -26 -22 -54 0 -58 C22 -54 22 -26 0 0 Z" fill="#ff5a1f" />
        <circle cy="-38" r="8" fill="#0b0b0b" />
      </g>
      <text x="360" y="300" fill="#f5ebdd" fontSize="18" fontFamily="sans-serif" fontWeight="700">K’bau Burguer</text>
      <text x="360" y="320" fill="#a89c8d" fontSize="13" fontFamily="sans-serif">Av. Brasil, 280 · Barnabé</text>
    </svg>
  );
}

export function Location() {
  const { brand, hours, texts } = useContent();
  const s = useOpenStatus();
  return (
    <section id="onde" className="bg-coal px-5 py-32 md:px-10 md:py-40" aria-labelledby="loc-title">
      <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-2">
        <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" data-cursor="Abrir" className="group relative block min-h-[320px] overflow-hidden rounded-[32px] border border-cream/10">
          <div className="absolute inset-0 transition-transform duration-1000 group-hover:scale-105"><MapArt /></div>
          <span className="absolute bottom-5 left-5 rounded-full bg-ink/80 px-4 py-2 text-sm backdrop-blur">Abrir no Google Maps →</span>
        </a>
        <div className="flex flex-col gap-8">
          <div>
            <p className="text-sm text-ember">Onde estamos</p>
            <h2 id="loc-title" className="display mt-4 text-[clamp(3rem,7vw,6.5rem)]">{texts.locationTitle.split(/,\s*/).map((l, i, a) => <span key={i} className="block">{l}{i < a.length - 1 ? "," : ""}</span>)}</h2>
            <p className="mt-4 text-lg text-cream/75">{brand.fullAddress}</p>
          </div>
          <StatusPill className="self-start text-sm" />
          <div>
            <h3 className="mb-3 text-sm font-semibold">Horários</h3>
            <ul className="divide-y divide-cream/10 rounded-2xl border border-cream/10">
              {hours.map((h) => {
                const today = s?.today === h.day;
                return (
                  <li key={h.day} className={`flex justify-between px-4 py-3 text-sm ${today ? "bg-flame/10 font-semibold text-cream" : "text-cream/70"}`}>
                    <span>{h.label}{today && <span className="ml-2 text-ember">hoje</span>}</span>
                    <span className="tabular-nums">{h.closed ? "Fechado" : `${h.open} – ${h.close}`}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">Área de entrega</h3>
            <p className="text-cream/70">{brand.deliveryArea}. Não achou seu bairro? Chama no WhatsApp.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" data-magnetic className="flex h-14 items-center rounded-full bg-cream px-8 font-semibold text-ink transition-colors hover:bg-cheese">Como chegar</a>
            <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener noreferrer" data-magnetic className="flex h-14 items-center gap-2 rounded-full border border-cream/30 px-8 font-semibold transition-colors hover:border-cream"><WhatsIcon /> {brand.whatsappDisplay}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 9. CTA final ---------------- */
export function FinalCTA() {
  const { texts } = useContent();
  const root = useRef<HTMLElement>(null);
  const [hungry, setHungry] = useState(false);
  useEffect(() => {
    if (reducedNow()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".cta-big", { scale: 0.85 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 text-center" aria-labelledby="cta-title">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(255,90,31,0.45),transparent_60%)]" />
      <h2 id="cta-title" className="cta-big display relative text-[clamp(4.5rem,17vw,17rem)]" onMouseEnter={() => setHungry(true)}>
        {texts.ctaTitle} <span className={`transition-colors duration-500 ${hungry ? "text-flame" : "outline-text"}`}>{texts.ctaHighlight}</span>
      </h2>
      <p className="relative mt-6 max-w-md text-lg text-cream/75">{texts.ctaText}</p>
      <button data-magnetic data-cursor="Pedir" onClick={() => scrollToId("#cardapio")} className="relative mt-10 h-16 rounded-full bg-flame px-12 text-lg font-semibold text-ink transition-colors hover:bg-cheese">
        {texts.ctaButton}
      </button>
    </section>
  );
}

/* ---------------- 10. Rodapé ---------------- */
function hoursSummary(hours: ReturnType<typeof useContent>["hours"]) {
  const open = hours.filter((h) => !h.closed);
  if (!open.length) return "Fechado temporariamente";
  const same = open.every((h) => h.open === open[0].open && h.close === open[0].close);
  if (same && open.length === 7) return `Todos os dias, ${open[0].open} às ${open[0].close}`;
  if (same) return `${open.map((h) => h.label.slice(0, 3)).join(", ")} · ${open[0].open} às ${open[0].close}`;
  return "Horários na seção Onde estamos";
}

export function Footer() {
  const { brand, hours, texts } = useContent();
  return (
    <footer className="relative overflow-hidden border-t border-cream/10 px-5 pb-28 pt-20 md:px-10 md:pb-10">
      <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo className="text-5xl" />
          <p className="mt-4 max-w-sm text-cream/60">{brand.tagline}. {texts.footerText}</p>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold text-cream/50">Peça por</h3>
          <ul className="space-y-2">
            <li><a className="hover:text-flame" href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp {brand.whatsappDisplay}</a></li>
            {brand.ifoodUrl && <li><a className="hover:text-flame" href={brand.ifoodUrl} target="_blank" rel="noopener noreferrer">iFood</a></li>}
            <li><a className="hover:text-flame" href={brand.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram @{brand.instagram}</a></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold text-cream/50">Visite</h3>
          <p>{brand.address}<br />{brand.city} · {brand.state}</p>
          <p className="mt-2 text-cream/60">{hoursSummary(hours)}</p>
        </div>
      </div>
      <p aria-hidden className="display outline-flame pointer-events-none mt-16 select-none whitespace-nowrap text-center text-[22vw] leading-[0.8]">{brand.shortName.toUpperCase().replace("'", "’")}</p>
      <div className="mx-auto mt-8 flex max-w-[1400px] flex-col justify-between gap-2 text-xs text-cream/60 md:flex-row">
        <span>© {new Date().getFullYear()} {brand.name}. Todos os direitos reservados.</span>
        <span className="flex gap-6">
          <a href={DEMO ? "#painel" : "/admin"} className="hover:text-cream">Área do dono</a>
          <button onClick={() => scrollToId("#topo")} className="hover:text-cream">Voltar ao topo ↑</button>
        </span>
      </div>
    </footer>
  );
}
