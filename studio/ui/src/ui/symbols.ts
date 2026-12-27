import type { Marked } from "~/lib/types";

const GEAR = (() => {
  let d = "";
  for (let i = 0; i < 32; i++) {
    const a = ((i - 0.5) * Math.PI) / 16;
    const r = i % 4 < 2 ? 11 : 8.2;
    d += `${i ? "L" : "M"}${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`;
  }
  return `${d}zM12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z`;
})();
/** The solid mark of a kind, where there is no brick to picture. */
export const SOLID: Record<string, [name: string, path: string]> = {
  flag: ["Flag", "M4 1.5h2.5V3H21l-4 5.500 4 5.500H6.500v8.500H4z"],
  star: ["Star", "M12 1l3.300 7.200 7.700.9-5.700 5.300 1.500 7.700L12 18.300l-6.800 3.800 1.500-7.700L1 9.100l7.700-.9z"],
  window: ["Window", "M2 3h20v18H2zM4.500 9v9.500h15V9z"],
  octagon: ["Stop sign", "M7.500 1.500h9l6 6v9l-6 6h-9l-6-6v-9zM6.500 10.200v3.600h11v-3.600z"],
  lock: ["Lock", "M6 10V7.500a6 6 0 0 1 12 0V10h1.500v12h-15V10zM9 10h6V7.500a3 3 0 0 0-6 0z"],
  shield: ["Shield", "M12 1.500l9 3.300v6.700c0 5.500-3.700 9-9 11-5.300-2-9-5.500-9-11V4.800z"],
  cylinder: [
    "Cylinder",
    "M12 1.500c5 0 8.500 1.400 8.500 3.300S17 8.100 12 8.100 3.500 6.700 3.500 4.800 7 1.500 12 1.500zM3.500 7.900c1.700 1.300 4.900 2 8.500 2s6.800-.7 8.500-2v4.400c0 1.900-3.500 3.200-8.500 3.200s-8.500-1.300-8.500-3.200zM3.500 15.200c1.700 1.300 4.900 2 8.500 2s6.800-.7 8.500-2v4.100c0 1.900-3.500 3.200-8.500 3.200s-8.500-1.300-8.500-3.200z",
  ],
  grid: ["Table", "M2 3h20v5H2zM2 10h6v5H2zM10 10h12v5H10zM2 17h6v5H2zM10 17h12v5H10z"],
  sheet: ["Sheet", "M4 1.500h10l6 6v15H4zM8 11v2h8v-2zM8 15.500v2h8v-2z"],
  gear: ["Gear", GEAR],
  bolt: ["Bolt", "M13.500 1L4 13.500h6.500L9 23l11-13.500h-7z"],
  tick: ["Tick", "M3 2h18v20H3zM10.600 17.600l7-8-1.900-1.600-5.200 5.900-2.300-2.300-1.700 1.700z"],
  target: [
    "Target",
    "M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zM12 5.500a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  ],
  medal: ["Medal", "M12 1a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM6 15.500L4 23l4-1.500 3 2.500v-7.500zM18 15.500l2 7.500-4-1.500-3 2.500v-7.500z"],
  arrows: ["Two arrows", "M2 4h12.500V1L22 6.500 14.500 12V9H2zM22 15v5H9.500v3L2 17.500 9.500 12v3z"],
  envelope: ["Envelope", "M1.500 4h21L12 12.500zM1.500 7L12 15.500 22.500 7v13h-21z"],
  play: ["Play", "M12 1.500a10.500 10.500 0 1 0 0 21 10.500 10.500 0 0 0 0-21zM9 7l8.500 5L9 17z"],
};
export const SYMBOLS: Record<Marked, string[]> = {
  feature: ["flag", "star", "window", "🎯", "✨"],
  constraint: ["octagon", "lock", "shield", "⛔", "📏"],
  contract: ["arrows", "envelope", "🤝", "✉️"],
  data: ["cylinder", "grid", "sheet", "🗄️", "📦"],
  mechanism: ["gear", "bolt", "play", "⚙️", "🔁"],
  criterion: ["tick", "target", "medal", "✅", "🧪"],
};
