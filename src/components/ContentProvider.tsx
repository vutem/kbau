"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { defaultContent, withDefaults, type SiteContent } from "@/data/site";

const Ctx = createContext<SiteContent>(defaultContent);
export const useContent = () => useContext(Ctx);

export const DEMO = process.env.NEXT_PUBLIC_DEMO_ADMIN === "1";
export const DEMO_KEY = "kbau-demo-content";

const hex = (v: string, fb: string) => (/^#[0-9a-f]{3,8}$/i.test(v) ? v : fb);

export function ContentProvider({ initial, children }: { initial: SiteContent; children: React.ReactNode }) {
  const [content, setContent] = useState(initial);

  useEffect(() => {
    // pré-visualização ao vivo vinda do painel e, na demonstração, conteúdo salvo no navegador
    const on = (e: Event) => setContent(withDefaults((e as CustomEvent<SiteContent>).detail));
    window.addEventListener("kbau:content", on);
    if (DEMO) {
      try {
        const raw = localStorage.getItem(DEMO_KEY);
        if (raw) setContent(withDefaults(JSON.parse(raw)));
      } catch {}
    }
    return () => window.removeEventListener("kbau:content", on);
  }, []);

  const t = content.theme;
  const css = `:root{--color-flame:${hex(t.flame, "#ff5a1f")};--color-cheese:${hex(t.cheese, "#ffb321")};--color-ink:${hex(t.ink, "#0b0b0b")}}`;
  return (
    <Ctx.Provider value={content}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {children}
    </Ctx.Provider>
  );
}
