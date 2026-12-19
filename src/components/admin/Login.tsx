"use client";
import { useState } from "react";

export default function Login({ configured, devHint }: { configured: boolean; devHint: boolean }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-5 text-cream">
      <form
        className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#161412] p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
          if (r.ok) location.reload();
          else {
            setErr((await r.json().catch(() => ({}))).error || "Não foi possível entrar");
            setBusy(false);
          }
        }}
      >
        <h1 className="display text-4xl">Painel</h1>
        <p className="mt-2 text-sm text-cream/60">Entre para editar o site.</p>
        {!configured ? (
          <p className="mt-6 rounded-xl bg-flame/15 p-4 text-sm">
            O painel ainda não tem senha. Configure a variável <code>ADMIN_PASSWORD</code> no servidor (na Vercel: Settings → Environment Variables) e publique de novo.
          </p>
        ) : (
          <>
            <label className="mt-6 block text-sm font-semibold" htmlFor="pw">Senha</label>
            <input id="pw" type="password" autoComplete="current-password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-white/10 bg-[#0f0e0d] px-3 text-base focus:border-flame focus:outline-none" />
            {err && <p role="alert" className="mt-2 text-sm text-flame">{err}</p>}
            <button disabled={busy || !pw} className="mt-6 h-12 w-full rounded-full bg-flame font-semibold text-ink transition-colors hover:bg-cheese disabled:opacity-50">
              {busy ? "Entrando…" : "Entrar"}
            </button>
            {devHint && <p className="mt-4 text-xs text-cream/50">Ambiente local: a senha padrão é “kbau”. Em produção, defina ADMIN_PASSWORD.</p>}
          </>
        )}
      </form>
    </main>
  );
}
