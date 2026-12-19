/**
 * Ilustração estática do topo: batatas fritas "voando" para fora de uma caixa.
 * SVG puro, sem animação e sem JavaScript (leve em qualquer aparelho).
 */

type Fry = { x: number; y: number; r: number; s: number; blur?: boolean; o?: number };

// posições pensadas a mão: um leque saindo da caixa + algumas soltas pelo espaço
const FRIES: Fry[] = [
  // leque saindo da caixa
  { x: 470, y: 455, r: -32, s: 1.05 },
  { x: 505, y: 420, r: -14, s: 1.1 },
  { x: 548, y: 405, r: 4, s: 1.15 },
  { x: 590, y: 418, r: 18, s: 1.05 },
  { x: 628, y: 448, r: 34, s: 1 },
  { x: 520, y: 330, r: -22, s: 0.95 },
  { x: 575, y: 300, r: 10, s: 1 },
  { x: 630, y: 335, r: 40, s: 0.9 },
  // voando mais alto
  { x: 455, y: 220, r: -48, s: 0.85 },
  { x: 560, y: 170, r: 22, s: 0.9 },
  { x: 680, y: 220, r: 62, s: 0.8 },
  { x: 735, y: 120, r: -18, s: 0.6, blur: true, o: 0.7 },
  { x: 380, y: 110, r: 35, s: 0.55, blur: true, o: 0.6 },
  { x: 640, y: 70, r: 80, s: 0.5, blur: true, o: 0.55 },
  // soltas na frente (maiores e desfocadas, dão profundidade)
  { x: 760, y: 470, r: -60, s: 1.5, blur: true, o: 0.9 },
  { x: 330, y: 600, r: 70, s: 1.35, blur: true, o: 0.85 },
  { x: 300, y: 320, r: -12, s: 0.7, o: 0.9 },
];

function FryShape({ f, i }: { f: Fry; i: number }) {
  const w = 26 * f.s;
  const h = 150 * f.s;
  return (
    <g transform={`translate(${f.x} ${f.y}) rotate(${f.r})`} opacity={(f.o ?? 1) * (f.blur ? 0.45 : 1)} >
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.28} fill={`url(#fr-g${i % 2})`} />
      <rect x={-w / 2 + w * 0.18} y={-h / 2 + 8} width={w * 0.2} height={h - 22} rx={w * 0.1} fill="#fff3c4" opacity="0.55" />
      <rect x={-w / 2} y={h / 2 - h * 0.12} width={w} height={h * 0.12} rx={w * 0.28} fill="#c9761b" opacity="0.6" />
      {[0.25, 0.55, 0.8].map((t) => (
        <circle key={t} cx={w * 0.12} cy={-h / 2 + h * t} r={1.6 * f.s} fill="#fff6dd" opacity="0.8" />
      ))}
    </g>
  );
}

export default function HeroFries({ className = "" }: { className?: string }) {
  const back = FRIES.slice(0, 14);
  const front = FRIES.slice(14);
  return (
    <svg viewBox="0 0 900 820" className={className} role="img" aria-label="Batatas fritas saltando de uma caixa">
      <defs>
        <linearGradient id="fr-g0" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffd36b" />
          <stop offset="0.6" stopColor="#f4b236" />
          <stop offset="1" stopColor="#d98a1f" />
        </linearGradient>
        <linearGradient id="fr-g1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.55" stopColor="#f7bd45" />
          <stop offset="1" stopColor="#e09526" />
        </linearGradient>
        <linearGradient id="fr-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-flame, #ff5a1f)" />
          <stop offset="1" stopColor="#8f1d05" />
        </linearGradient>
        <radialGradient id="fr-glow">
          <stop offset="0" stopColor="#ff7a1a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff7a1a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fr-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <filter id="fr-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <circle cx="560" cy="420" r="360" fill="url(#fr-glow)" />
      <ellipse cx="560" cy="770" rx="190" ry="26" fill="url(#fr-shadow)" />

      {back.map((f, i) => <FryShape key={i} f={f} i={i} />)}

      {/* caixa */}
      <g>
        <path d="M410 500 L710 500 L668 760 Q560 782 452 760 Z" fill="url(#fr-box)" />
        <path d="M410 500 L710 500 L700 548 L420 548 Z" fill="#ffffff" opacity="0.12" />
        <path d="M410 500 Q560 470 710 500" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="4" fill="none" />
        <path d="M440 520 L470 740" stroke="#000" strokeOpacity="0.15" strokeWidth="10" />
        <text x="560" y="660" textAnchor="middle" fontFamily="var(--font-anton), Impact, sans-serif" fontSize="64" fill="#fff3d6" letterSpacing="2">K’BAU</text>
      </g>

      {front.map((f, i) => <FryShape key={i} f={f} i={i + 1} />)}
    </svg>
  );
}
