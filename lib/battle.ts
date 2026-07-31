export function randomDamage(): number {
  return 10 + Math.round(Math.random() * 18);
}

export function dimColor(brightHex: string, hpPct: number): string {
  const c = parseInt(brightHex.replace("#", ""), 16);
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const t = Math.max(0.2, hpPct / 100);
  const mix = (ch: number) => Math.round(ch * t + 20 * (1 - t));
  return "rgb(" + mix(r) + "," + mix(g) + "," + mix(b) + ")";
}
