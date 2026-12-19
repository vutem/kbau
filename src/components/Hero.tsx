"use client";
import { useEffect, useRef } from "react";
import { useContent } from "./ContentProvider";
import { StatusPill } from "./Chrome";
import HeroFries from "./HeroFries";
import { gsap, introDelay, scrollToId, usePrefersReducedMotion } from "./Motion";

/** Divide "Frase um. Frase dois." em frases, mantendo o ponto. */
const sentences = (t: string) => t.split(/(?<=\.)\s+/).filter(Boolean);

export default function Hero() {
  const { brand, texts } = useContent();
  const root = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  // só a entrada do texto, uma vez; a ilustração é estática
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const d = introDelay();
      gsap.from(".hero-line > span", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.08, delay: d });
      gsap.from(".hero-fade", { opacity: 0, y: 20, duration: 1, ease: "power3.out", stagger: 0.1, delay: d + 0.35 });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  const words = sentences(brand.slogan);

  return (
    <section id="topo" ref={root} className="relative min-h-[100svh] overflow-hidden" aria-label="Apresentação">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_60%,rgba(255,90,31,0.22),transparent_55%),radial-gradient(ellipse_at_20%_10%,rgba(255,179,33,0.07),transparent_40%)]" />

      {/* batatas voando (SVG estático) */}
      <div aria-hidden className="pointer-events-none absolute -right-[30%] top-[7%] flex h-[40%] justify-end opacity-50 md:inset-y-0 md:left-[50%] md:right-0 md:top-0 md:h-auto md:items-center md:justify-center md:opacity-100">
        <HeroFries className="h-full w-auto max-w-none md:h-[84%]" />
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-ink via-ink/85 to-transparent md:hidden" />

      <div className="relative z-10 flex min-h-[100svh] flex-col justify-end px-5 pb-28 md:justify-center md:px-10 md:pb-0 md:pt-28">
        <p className="hero-fade mb-5 flex flex-wrap items-center gap-3 text-sm text-cream/70">
          <span>{texts.heroKicker} · {brand.city}/{brand.state}</span>
          <span className="md:hidden"><StatusPill /></span>
        </p>
        <h1 className="display text-[clamp(3.2rem,min(11vw,15svh),11rem)]">
          {words.map((w, i) => (
            <span key={i} className="hero-line -mt-[0.14em] block overflow-hidden pb-[0.04em] pt-[0.14em]">
              <span className={`block ${i === 1 ? "text-flame" : i === 2 ? "outline-text" : ""}`}>{w}</span>
            </span>
          ))}
        </h1>
        <p className="hero-fade mt-6 max-w-md text-base text-cream/75 md:text-lg">{texts.heroText}</p>
        <div className="hero-fade mt-8 flex flex-wrap gap-3">
          <button data-magnetic onClick={() => scrollToId("#cardapio")} className="h-14 rounded-full bg-flame px-8 font-semibold text-ink transition-colors hover:bg-cheese">
            {texts.heroCta1}
          </button>
          <button data-magnetic onClick={() => scrollToId("#burgers")} className="h-14 rounded-full border border-cream/30 px-8 font-semibold transition-colors hover:border-cream hover:bg-cream hover:text-ink">
            {texts.heroCta2}
          </button>
        </div>
      </div>
    </section>
  );
}
