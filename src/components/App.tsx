"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { DEMO, useContent } from "./ContentProvider";
import { FloatingActions, Nav, Preloader } from "./Chrome";
import Hero from "./Hero";
import { CartDrawer, Menu } from "./Menu";
import { Cursor, ScrollTrigger, SmoothScroll } from "./Motion";
import { FinalCTA, Footer, Insta, Location, Manifesto, Process, Proof, Signature } from "./Sections";

const AdminPanel = dynamic(() => import("./admin/AdminPanel"), { ssr: false });

export default function App() {
  const content = useContent();
  const [admin, setAdmin] = useState(false);

  // na prévia estática, o painel de demonstração abre em #painel
  useEffect(() => {
    if (!DEMO) return;
    const on = () => setAdmin(location.hash === "#painel");
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  useEffect(() => {
    // recalcula posições quando fontes e imagens terminam de carregar
    const r = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(r);
    window.addEventListener("load", r);
    return () => window.removeEventListener("load", r);
  }, []);

  if (admin)
    return (
      <AdminPanel
        initial={content}
        mode="demo"
        onExit={() => {
          history.replaceState(null, "", location.pathname + location.search);
          setAdmin(false);
          window.scrollTo(0, 0);
        }}
      />
    );

  return (
    <>
      <a href="#cardapio" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-cream focus:px-4 focus:py-2 focus:text-ink">
        Pular para o cardápio
      </a>
      <SmoothScroll />
      <Cursor />
      <Preloader />
      <Nav />
      <main>
        <Hero />
        <Manifesto />
        <Signature />
        <Menu />
        <Process />
        <Proof />
        <Insta />
        <Location />
        <FinalCTA />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingActions />
    </>
  );
}
