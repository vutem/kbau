"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

let lenis: Lenis | null = null;

let introCache: number | null = null;
/** Segundos até a página aparecer: o preloader só roda na primeira visita da sessão. */
export function introDelay() {
  if (introCache !== null) return introCache;
  if (typeof window === "undefined") return 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try {
    seen = sessionStorage.getItem("kbau-intro") === "1";
    sessionStorage.setItem("kbau-intro", "1");
  } catch {}
  introCache = reduced || seen ? 0 : 1.7;
  return introCache;
}

/** Rola suavemente até um seletor (usa Lenis quando ativo). */
export function scrollToId(id: string) {
  const el = document.querySelector(id) as HTMLElement | null;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -70, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}

export function stopScroll(stop: boolean) {
  if (!lenis) {
    document.documentElement.style.overflow = stop ? "hidden" : "";
    return;
  }
  if (stop) lenis.stop();
  else lenis.start();
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1.4 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);
  return null;
}

/** Cursor customizado: anel que vira rótulo ("Ver", "Pedir") e botões magnéticos. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [on, setOn] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) return;
    setOn(true);
    document.documentElement.classList.add("has-cursor");
    const xDot = gsap.quickTo(dot.current, "x", { duration: 0.08 });
    const yDot = gsap.quickTo(dot.current, "y", { duration: 0.08 });
    const xRing = gsap.quickTo(ring.current, "x", { duration: reduced ? 0.01 : 0.45, ease: "power3" });
    const yRing = gsap.quickTo(ring.current, "y", { duration: reduced ? 0.01 : 0.45, ease: "power3" });

    let magnet: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      xDot(e.clientX); yDot(e.clientY); xRing(e.clientX); yRing(e.clientY);
      const t = e.target as HTMLElement;
      const c = t.closest<HTMLElement>("[data-cursor]");
      setLabel(c?.dataset.cursor ?? "");
      const hoverable = t.closest("a,button,[role=button],input,select,textarea,label");
      ring.current?.classList.toggle("is-hover", !!hoverable && !c);
      const m = t.closest<HTMLElement>("[data-magnetic]");
      if (magnet && magnet !== m) gsap.to(magnet, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.4)" });
      magnet = m;
      if (m && !reduced) {
        const r = m.getBoundingClientRect();
        gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4, ease: "power3" });
      }
    };
    const leave = () => setLabel("");
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div aria-hidden className={on ? "" : "hidden"}>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[90] -ml-1 -mt-1 h-2 w-2 rounded-full bg-flame mix-blend-difference" />
      <div
        ref={ring}
        className={`cursor-ring pointer-events-none fixed left-0 top-0 z-[89] flex items-center justify-center rounded-full border transition-[width,height,margin,background,border-color] duration-300 ${
          label ? "-ml-12 -mt-12 h-24 w-24 border-flame bg-flame text-ink" : "-ml-5 -mt-5 h-10 w-10 border-cream/40"
        }`}
      >
        <span className={`display text-lg transition-opacity ${label ? "opacity-100" : "opacity-0"}`}>{label}</span>
      </div>
      <style>{`.cursor-ring.is-hover{width:64px;height:64px;margin:-32px 0 0 -32px;border-color:var(--color-cheese)}`}</style>
    </div>
  );
}
