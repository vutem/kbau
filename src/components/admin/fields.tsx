"use client";
import { useId, useState } from "react";

const base =
  "w-full rounded-xl border border-white/10 bg-[#0f0e0d] px-3 text-base text-cream placeholder:text-cream/30 transition-colors focus:border-flame focus:outline-none";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-cream/90">{label}</span>
      {children}
      {hint && <span className="text-xs text-cream/55">{hint}</span>}
    </div>
  );
}

export function Text({ label, value, onChange, hint, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string; type?: string }) {
  const id = useId();
  return (
    <label htmlFor={id} className="block">
      <Field label={label} hint={hint}>
        <input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${base} h-11`} />
      </Field>
    </label>
  );
}

export function Area({ label, value, onChange, hint, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; hint?: string; rows?: number }) {
  const id = useId();
  return (
    <label htmlFor={id} className="block">
      <Field label={label} hint={hint}>
        <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={`${base} py-2.5`} />
      </Field>
    </label>
  );
}

export function Num({ label, value, onChange, hint, step = 0.01, prefix }: { label: string; value: number; onChange: (v: number) => void; hint?: string; step?: number; prefix?: string }) {
  const id = useId();
  const [raw, setRaw] = useState(String(value).replace(".", ","));
  const [prev, setPrev] = useState(value);
  if (value !== prev) {
    // valor mudou por fora (ex.: trocou de produto): atualiza o texto do campo
    setPrev(value);
    if (Number(raw.replace(",", ".")) !== value) setRaw(String(value).replace(".", ","));
  }
  return (
    <label htmlFor={id} className="block">
      <Field label={label} hint={hint}>
        <div className="relative">
          {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-cream/50">{prefix}</span>}
          <input
            id={id}
            inputMode="decimal"
            value={raw}
            step={step}
            onChange={(e) => {
              const v = e.target.value.replace(/[^\d.,-]/g, "");
              setRaw(v);
              const n = Number(v.replace(",", "."));
              if (!Number.isNaN(n)) { setPrev(n); onChange(n); }
            }}
            className={`${base} h-11 ${prefix ? "pl-10" : ""}`}
          />
        </div>
      </Field>
    </label>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#0f0e0d] px-4 py-3">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-xs text-cream/55">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-white/15 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-cream after:transition-transform peer-checked:bg-flame peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-cheese" />
    </label>
  );
}

export function Color({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <label htmlFor={id} className="block">
      <Field label={label}>
        <div className="flex items-center gap-3">
          <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-11 w-14 cursor-pointer rounded-lg border border-white/10 bg-transparent" />
          <input value={value} onChange={(e) => onChange(e.target.value)} aria-label={`${label} (código)`} className={`${base} h-11 font-mono`} />
        </div>
      </Field>
    </label>
  );
}

export function Select({ label, value, onChange, options, hint }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; hint?: string }) {
  const id = useId();
  return (
    <label htmlFor={id} className="block">
      <Field label={label} hint={hint}>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${base} h-11`}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </Field>
    </label>
  );
}

/** Reduz a imagem no navegador antes de enviar (máx. `max` px, WebP). */
export async function shrinkImage(file: File, max = 1600): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b ?? file), "image/webp", 0.85));
}

export function ImageField({
  label,
  value,
  onChange,
  upload,
  hint,
  max = 1600,
  contain = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  upload: (b: Blob) => Promise<string>;
  hint?: string;
  max?: number;
  contain?: boolean;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);

  const handle = async (f?: File | null) => {
    if (!f) return;
    if (!f.type.startsWith("image/") || f.type === "image/svg+xml") return setErr("Envie uma imagem JPG, PNG ou WebP.");
    setBusy(true);
    setErr("");
    try {
      onChange(await upload(await shrinkImage(f, max)));
    } catch (e) {
      setErr((e as Error).message || "Falha ao enviar");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Field label={label} hint={hint}>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files?.[0]); }}
        className={`flex items-center gap-4 rounded-xl border border-dashed p-3 transition-colors ${drag ? "border-flame bg-flame/10" : "border-white/15 bg-[#0f0e0d]"}`}
      >
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-black/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="" className={`h-full w-full ${contain ? "object-contain p-1" : "object-cover"}`} /> : <span className="text-xs text-cream/40">sem imagem</span>}
        </div>
        <div className="flex flex-1 flex-col gap-2 text-sm">
          <div className="flex flex-wrap gap-2">
            <label htmlFor={id} className="cursor-pointer rounded-full bg-cream px-4 py-2 font-semibold text-ink hover:bg-cheese">
              {busy ? "Enviando…" : value ? "Trocar imagem" : "Enviar imagem"}
            </label>
            <input id={id} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="sr-only" disabled={busy} onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
            {value && (
              <button type="button" onClick={() => onChange("")} className="rounded-full border border-white/20 px-4 py-2 hover:border-cream">
                Remover
              </button>
            )}
          </div>
          <span className="text-xs text-cream/50">ou arraste a imagem para cá</span>
          {err && <span className="text-xs text-flame" role="alert">{err}</span>}
        </div>
      </div>
    </Field>
  );
}

/** Botão de excluir com confirmação em dois cliques (sem janelas do navegador). */
export function DangerButton({ onConfirm, children = "Excluir" }: { onConfirm: () => void; children?: React.ReactNode }) {
  const [armed, setArmed] = useState(false);
  return (
    <button
      type="button"
      onClick={() => (armed ? (onConfirm(), setArmed(false)) : setArmed(true))}
      onBlur={() => setArmed(false)}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${armed ? "bg-flame text-ink" : "border border-white/15 text-cream/80 hover:border-flame hover:text-flame"}`}
    >
      {armed ? "Clique de novo para confirmar" : children}
    </button>
  );
}

export function Card({ title, children, actions }: { title?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-2xl border border-white/10 bg-[#161412] p-5 md:p-6">
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {title && <h3 className="text-lg font-bold">{title}</h3>}
          {actions}
        </div>
      )}
      <div className="grid gap-4">{children}</div>
    </section>
  );
}
