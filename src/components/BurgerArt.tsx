import type { Layer } from "@/data/site";
import { useId } from "react";

/** Altura que cada camada ocupa na pilha (unidades do viewBox). */
const H: Record<Layer, number> = {
  "bun-bottom": 34,
  "bun-top": 70,
  patty: 30,
  cheese: 8,
  "cheddar-melt": 9,
  bacon: 12,
  lettuce: 12,
  tomato: 11,
  onion: 9,
  egg: 14,
  mayo: 6,
};

const W = 320;
const CX = W / 2;

function wave(y: number, half: number, amp: number, n: number) {
  let d = `M ${CX - half} ${y}`;
  const step = (half * 2) / n;
  for (let i = 0; i < n; i++) {
    const x = CX - half + step * i;
    d += ` Q ${x + step / 2} ${y + (i % 2 ? -amp : amp)} ${x + step} ${y}`;
  }
  return d;
}

function LayerShape({ layer, y, uid }: { layer: Layer; y: number; uid: string }) {
  const g = (n: string) => `url(#${uid}-${n})`;
  switch (layer) {
    case "bun-bottom":
      return (
        <g>
          <path d={`M ${CX - 128} ${y} H ${CX + 128} Q ${CX + 132} ${y + 30} ${CX + 100} ${y + 34} H ${CX - 100} Q ${CX - 132} ${y + 30} ${CX - 128} ${y} Z`} fill={g("bun")} />
          <rect x={CX - 128} y={y} width={256} height={7} rx={3} fill="#F6D29A" opacity={0.55} />
        </g>
      );
    case "bun-top": {
      const seeds = [
        [-70, 30], [-40, 16], [-8, 24], [24, 12], [56, 26], [84, 40], [-96, 46], [6, 44], [-50, 44], [40, 46],
      ];
      return (
        <g>
          <path d={`M ${CX - 136} ${y + 70} Q ${CX - 140} ${y - 4} ${CX} ${y} Q ${CX + 140} ${y - 4} ${CX + 136} ${y + 70} Z`} fill={g("bun")} />
          <path d={`M ${CX - 110} ${y + 30} Q ${CX - 80} ${y + 6} ${CX - 20} ${y + 6}`} stroke="#FFE2B0" strokeOpacity={0.45} strokeWidth={8} strokeLinecap="round" fill="none" />
          {seeds.map(([dx, dy], i) => (
            <ellipse key={i} cx={CX + dx} cy={y + dy} rx={5} ry={2.6} fill="#FFF4DC" transform={`rotate(${(i * 37) % 60 - 30} ${CX + dx} ${y + dy})`} />
          ))}
        </g>
      );
    }
    case "patty":
      return (
        <g>
          <path d={`M ${CX - 140} ${y + 8} Q ${CX - 146} ${y} ${CX - 120} ${y} H ${CX + 120} Q ${CX + 146} ${y} ${CX + 140} ${y + 8} L ${CX + 136} ${y + 24} Q ${CX + 130} ${y + 31} ${CX + 110} ${y + 30} H ${CX - 110} Q ${CX - 130} ${y + 31} ${CX - 136} ${y + 24} Z`} fill={g("meat")} />
          {[-100, -60, -20, 20, 60, 100].map((dx, i) => (
            <circle key={i} cx={CX + dx} cy={y + 10 + (i % 2) * 9} r={2.2} fill="#140804" opacity={0.6} />
          ))}
          <path d={`M ${CX - 120} ${y + 4} H ${CX + 120}`} stroke="#8A4A2A" strokeOpacity={0.5} strokeWidth={2} />
        </g>
      );
    case "cheese":
      return (
        <path
          d={`M ${CX - 138} ${y} H ${CX + 138} L ${CX + 130} ${y + 8} L ${CX + 112} ${y + 22} L ${CX + 100} ${y + 8} H ${CX - 40} L ${CX - 52} ${y + 18} L ${CX - 64} ${y + 8} H ${CX - 120} L ${CX - 132} ${y + 16} Z`}
          fill={g("cheese")}
        />
      );
    case "cheddar-melt":
      return (
        <path
          d={`M ${CX - 140} ${y} H ${CX + 140} Q ${CX + 132} ${y + 9} ${CX + 118} ${y + 8} Q ${CX + 108} ${y + 28} ${CX + 98} ${y + 8} H ${CX + 20} Q ${CX + 10} ${y + 22} ${CX} ${y + 8} H ${CX - 70} Q ${CX - 82} ${y + 32} ${CX - 94} ${y + 8} H ${CX - 126} Q ${CX - 138} ${y + 8} ${CX - 140} ${y} Z`}
          fill={g("cheddar")}
        />
      );
    case "bacon":
      return (
        <g>
          <path d={wave(y + 7, 134, 5, 8)} stroke="#A2321F" strokeWidth={10} strokeLinecap="round" fill="none" />
          <path d={wave(y + 6, 130, 5, 8)} stroke="#F4B49A" strokeWidth={2.4} fill="none" />
          <path d={wave(y + 10, 126, 4, 8)} stroke="#6E1A0E" strokeWidth={2} fill="none" />
        </g>
      );
    case "lettuce":
      return <path d={`${wave(y + 10, 146, 7, 12)} L ${CX + 146} ${y + 2} H ${CX - 146} Z`} fill={g("lettuce")} />;
    case "tomato":
      return (
        <g>
          {[-84, 0, 84].map((dx) => (
            <g key={dx}>
              <ellipse cx={CX + dx} cy={y + 6} rx={50} ry={6} fill="#D4322A" />
              <ellipse cx={CX + dx} cy={y + 5} rx={40} ry={3.4} fill="#F0645A" />
            </g>
          ))}
        </g>
      );
    case "onion":
      return (
        <g fill="none" strokeWidth={3}>
          {[-90, -30, 30, 90].map((dx) => (
            <ellipse key={dx} cx={CX + dx} cy={y + 4} rx={34} ry={4} stroke="#C98BB0" />
          ))}
          {[-60, 0, 60].map((dx) => (
            <ellipse key={dx} cx={CX + dx} cy={y + 5} rx={30} ry={3.4} stroke="#F1DDE8" />
          ))}
        </g>
      );
    case "egg":
      return (
        <g>
          <path d={`M ${CX - 120} ${y + 8} Q ${CX - 110} ${y - 4} ${CX - 40} ${y} Q ${CX + 30} ${y - 6} ${CX + 100} ${y + 2} Q ${CX + 132} ${y + 8} ${CX + 110} ${y + 14} H ${CX - 112} Q ${CX - 128} ${y + 12} ${CX - 120} ${y + 8} Z`} fill="#FFF8EC" />
          <ellipse cx={CX - 10} cy={y + 3} rx={30} ry={8} fill={g("yolk")} />
        </g>
      );
    case "mayo":
      return (
        <path
          d={`M ${CX - 136} ${y} H ${CX + 136} Q ${CX + 128} ${y + 6} ${CX + 90} ${y + 6} Q ${CX + 80} ${y + 16} ${CX + 70} ${y + 6} H ${CX - 30} Q ${CX - 38} ${y + 13} ${CX - 46} ${y + 6} H ${CX - 128} Z`}
          fill="#FFF1C9"
        />
      );
  }
}

/**
 * Ilustração vetorial do burger montado a partir das camadas do cardápio.
 * `--spread` (CSS) afasta as camadas: use no hover para "explodir" o burger.
 */
export default function BurgerArt({ layers, className, title }: { layers: Layer[]; className?: string; title?: string }) {
  const uid = useId().replace(/:/g, "");
  const total = layers.reduce((s, l) => s + H[l], 0);
  const pad = 40;
  const height = total + pad * 2;
  // posições de baixo para cima
  let cursor = height - pad;
  const placed = layers.map((l, i) => {
    cursor -= H[l];
    return { l, y: cursor, i };
  });
  const mid = (layers.length - 1) / 2;
  return (
    <svg viewBox={`0 ${-30} ${W} ${height + 40}`} className={className} role="img" aria-label={title ?? "Ilustração do burger"}>
      <defs>
        <linearGradient id={`${uid}-bun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2B35C" />
          <stop offset="0.55" stopColor="#D27F2C" />
          <stop offset="1" stopColor="#9A4E16" />
        </linearGradient>
        <linearGradient id={`${uid}-meat`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6B3520" />
          <stop offset="0.5" stopColor="#3D1B0E" />
          <stop offset="1" stopColor="#1E0C05" />
        </linearGradient>
        <linearGradient id={`${uid}-cheese`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE07A" />
          <stop offset="1" stopColor="#F5B521" />
        </linearGradient>
        <linearGradient id={`${uid}-cheddar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFB547" />
          <stop offset="1" stopColor="#E9780E" />
        </linearGradient>
        <linearGradient id={`${uid}-lettuce`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A6DB5E" />
          <stop offset="1" stopColor="#4F9A2A" />
        </linearGradient>
        <radialGradient id={`${uid}-yolk`}>
          <stop offset="0" stopColor="#FFC93A" />
          <stop offset="1" stopColor="#F09A12" />
        </radialGradient>
        <radialGradient id={`${uid}-shadow`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={CX} cy={height - pad + 6} rx={150} ry={14} fill={`url(#${uid}-shadow)`} />
      {placed.map(({ l, y, i }) => (
        <g
          key={i}
          className="burger-layer"
          style={{ transform: `translateY(calc(var(--spread, 0px) * ${(mid - i).toFixed(2)}))` }}
        >
          <LayerShape layer={l} y={y} uid={uid} />
        </g>
      ))}
    </svg>
  );
}

/** Ilustrações simples para itens sem camadas (porções, bebidas, sobremesas). */
export function ItemArt({ category, className }: { category: string; className?: string }) {
  if (category === "bebidas")
    return (
      <svg viewBox="0 0 200 200" className={className} aria-hidden>
        <ellipse cx="100" cy="178" rx="46" ry="8" fill="#000" opacity="0.45" />
        <rect x="64" y="40" width="72" height="138" rx="12" fill="#B3121B" />
        <rect x="64" y="40" width="72" height="12" rx="6" fill="#D9D9D9" />
        <rect x="64" y="166" width="72" height="12" rx="6" fill="#BDBDBD" />
        <path d="M74 90 Q100 70 126 90 Q100 110 74 90" fill="#fff" opacity="0.9" />
        <rect x="74" y="56" width="10" height="100" rx="5" fill="#fff" opacity="0.18" />
      </svg>
    );
  if (category === "sobremesas")
    return (
      <svg viewBox="0 0 200 200" className={className} aria-hidden>
        <ellipse cx="100" cy="170" rx="70" ry="10" fill="#000" opacity="0.45" />
        <path d="M40 90 L160 90 L150 160 Q100 172 50 160 Z" fill="#3A1F14" />
        <path d="M40 90 Q100 60 160 90 Q100 110 40 90" fill="#5A2E1C" />
        <path d="M60 86 Q80 72 100 84 Q120 70 140 86" stroke="#8B4A2B" strokeWidth="4" fill="none" />
        <circle cx="120" cy="76" r="7" fill="#C1272D" />
      </svg>
    );
  // porções
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <ellipse cx="100" cy="176" rx="64" ry="9" fill="#000" opacity="0.45" />
      {Array.from({ length: 13 }).map((_, i) => (
        <rect key={i} x={58 + i * 6.5} y={44 + ((i * 17) % 30)} width="9" height="80" rx="3" fill={i % 2 ? "#F5C048" : "#EBAA2E"} transform={`rotate(${(i - 6) * 3} ${62 + i * 6.5} 120)`} />
      ))}
      <path d="M50 100 H150 L138 172 H62 Z" fill="#C8102E" />
      <path d="M50 100 H150 L146 116 H54 Z" fill="#E2283F" />
      <rect x="70" y="132" width="60" height="8" rx="4" fill="#FFF3D6" />
    </svg>
  );
}
