import type { Hours } from "@/data/site";

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/** Hora atual em Gravataí (America/Sao_Paulo), independente do fuso do visitante. */
export function nowInBrazil() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return { day: days.indexOf(get("weekday")), min: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
}

export function openStatus(all: Hours) {
  const hours = all.filter((h) => !h.closed);
  const { day, min } = nowInBrazil();
  const today = hours.find((h) => h.day === day);
  const yesterday = hours.find((h) => h.day === (day + 6) % 7);
  // Turno de ontem que passa da meia-noite
  if (yesterday) {
    const o = toMin(yesterday.open), c = toMin(yesterday.close);
    if (c < o && min < c) return { open: true, label: `Aberto agora · fecha às ${yesterday.close}`, today: day };
  }
  if (today) {
    const o = toMin(today.open), c = toMin(today.close);
    const overnight = c < o;
    if (min >= o && (overnight || min < c)) return { open: true, label: `Aberto agora · fecha às ${today.close}`, today: day };
    if (min < o) return { open: false, label: `Fechado · abre hoje às ${today.open}`, today: day };
  }
  for (let i = 1; i <= 7; i++) {
    const next = hours.find((h) => h.day === (day + i) % 7);
    if (next) return { open: false, label: `Fechado · abre ${i === 1 ? "amanhã" : next.label.toLowerCase()} às ${next.open}`, today: day };
  }
  return { open: false, label: "Fechado", today: day };
}
