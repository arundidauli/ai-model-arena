import type { ColorRamp } from "@/data/fighters";

export default function Robot({ c }: { c: ColorRamp }) {
  return (
    <svg viewBox="-90 -100 180 250">
      <rect x="-14" y="30" width="28" height="90" rx="6" fill={c.dim} />
      <polygon points="-70,80 -50,60 -50,120 -70,140" fill={c.dim} />
      <polygon points="70,80 50,60 50,120 70,140" fill={c.dim} />
      <polygon points="-46,10 46,10 60,90 -60,90" fill={c.base} />
      <circle cx="0" cy="55" r="16" fill={c.light} className="core" />
      <circle cx="0" cy="55" r="8" fill={c.pale} />
      <polygon points="-30,-70 30,-70 40,-20 -40,-20" fill={c.base} />
      <polygon points="-24,-48 24,-48 24,-32 -24,-32" fill={c.dark} />
      <rect x="-18" y="-44" width="14" height="8" fill={c.light} className="visor" />
      <rect x="4" y="-44" width="14" height="8" fill={c.light} className="visor" />
      <polygon points="-20,-70 20,-70 14,-88 -14,-88" fill={c.dim} />
    </svg>
  );
}
