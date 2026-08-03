# Cyberpunk Neon Re-theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **STATUS (2026-08-03): IMPLEMENTED.** Built and shipped. Superseded in part by the later anime-fighters rewrite: the `select` holo dropdown and deployment-pod picker cards were replaced by clickable roster cards, and `Robot.tsx` was replaced by `Character.tsx`. Battle is now turn-based (see `2026-07-31-anime-mech-impact.md` status note). Treat file/code references below as historical.

**Goal:** Re-theme the Model Arena Next.js demo into a cyberpunk-neon robotic experience: new palette, glitch title, deployment-pod selectors, a GSAP "system boot" loading sequence, and neon battle HUD with distinct per-model mech silhouettes.

**Architecture:** Pure presentational upgrade. `data/fighters.ts` gains `variant` + `stats` per model; `Robot.tsx` switches on variant; `LoadingScreen.tsx` is rewritten as a boot sequence; `SelectScreen.tsx` + `Arena.tsx` gain small markup hooks; `globals.css` carries the whole theme. Fight logic, timings, audio, screen flow, and the React/GSAP split are untouched.

**Tech Stack:** Next.js 16 (App Router, TypeScript, Turbopack), GSAP + `@gsap/react` (already installed). No new dependencies.

## Global Constraints

- **No new npm dependencies** — GSAP and `@gsap/react` only.
- **Do not break `.core` class in `Robot.tsx`** — `Arena.tsx` queries `.core` via `querySelector<SVGCircleElement>(".core")` and tweens it (pulse + dim). The core `<circle>` must keep `className="core"`.
- **Do not change battle behavior** — same random attacker, damage 10–28, same GSAP attack timeline, same audio calls, same screen flow (`select → loading → battle`), same `FightApp` screen transitions.
- **No test framework** — verification is `npm run build` (type check) + `npm run dev` visual check in the browser.
- Colors: theme tokens are cyan `#00F0FF`, magenta `#FF2E88`, bg `#04060B`, panel `#0A1018`, line `#1A2A3A`. Per-fighter accent colors come from existing `RAMPS` in `data/fighters.ts`.
- Fonts stay: Bebas Neue (display), Orbitron (HUD), Inter (body).

---

### Task 1: Add `variant` and `stats` to fighter data

**Files:**
- Modify: `data/fighters.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `RobotVariant` type, `RobotStats` type, `Model.variant: RobotVariant`, `Model.stats: RobotStats`, `Fighter.variant: RobotVariant`, `Fighter.stats: RobotStats`, `fighterFrom(model)` returns the new fields.

- [x] **Step 1: Edit `data/fighters.ts` to the full content below**

```ts
export type ColorRamp = {
  base: string;
  light: string;
  dim: string;
  dark: string;
  pale: string;
};

export const RAMPS: Record<string, ColorRamp> = {
  teal: { base: "#1D9E75", light: "#5DCAA5", dim: "#0F6E56", dark: "#04342C", pale: "#E1F5EE" },
  coral: { base: "#D85A30", light: "#F0997B", dim: "#993C1D", dark: "#4A1B0C", pale: "#FAECE7" },
  blue: { base: "#378ADD", light: "#85B7EB", dim: "#185FA5", dark: "#042C53", pale: "#E6F1FB" },
  purple: { base: "#7F77DD", light: "#AFA9EC", dim: "#534AB7", dark: "#26215C", pale: "#EEEDFE" },
  amber: { base: "#BA7517", light: "#EF9F27", dim: "#854F0B", dark: "#412402", pale: "#FAEEDA" },
  pink: { base: "#D4537E", light: "#ED93B1", dim: "#993556", dark: "#4B1528", pale: "#FBEAF0" },
};

export type RobotVariant = "visor" | "horn" | "wings" | "cannon" | "blade" | "crown";

export type RobotStats = { pwr: number; arm: number; spd: number };

export type Model = { id: string; name: string; ramp: string; variant: RobotVariant; stats: RobotStats };

export const MODELS: Model[] = [
  { id: "sonnet5", name: "SONNET 5", ramp: "teal", variant: "visor", stats: { pwr: 82, arm: 74, spd: 90 } },
  { id: "codex54", name: "CODEX 5.4", ramp: "coral", variant: "horn", stats: { pwr: 95, arm: 60, spd: 70 } },
  { id: "gemini3", name: "GEMINI 3 PRO", ramp: "blue", variant: "wings", stats: { pwr: 70, arm: 95, spd: 65 } },
  { id: "grok5", name: "GROK 5", ramp: "purple", variant: "cannon", stats: { pwr: 90, arm: 70, spd: 55 } },
  { id: "gpt51", name: "GPT-5.1", ramp: "amber", variant: "blade", stats: { pwr: 78, arm: 78, spd: 78 } },
  { id: "llama4", name: "LLAMA 4", ramp: "pink", variant: "crown", stats: { pwr: 85, arm: 88, spd: 60 } },
];

export type Fighter = { name: string; colors: ColorRamp; variant: RobotVariant; stats: RobotStats };

export function fighterFrom(model: Model): Fighter {
  return { name: model.name, colors: RAMPS[model.ramp], variant: model.variant, stats: model.stats };
}
```

- [x] **Step 2: Verify type check**

Run: `npm run build`
Expected: compiles and TypeScript passes. (`Fighter` now has two more required fields; nothing constructs `Fighter` directly except `fighterFrom`, so this passes.)

---

### Task 2: Robot variants + neon core

**Files:**
- Modify: `components/Robot.tsx`

**Interfaces:**
- Consumes: `RobotVariant`, `ColorRamp` from `@/data/fighters`.
- Produces: `<Robot c={ColorRamp} variant?: RobotVariant>` — renders same viewBox, keeps `.core` circle class, adds neon glow to core, switches head/shoulder shapes by variant. Default `variant` is `"visor"` so current call sites still compile.

- [x] **Step 1: Replace `components/Robot.tsx` with the content below**

```tsx
import type { ColorRamp, RobotVariant } from "@/data/fighters";

const visor = (c: ColorRamp) => (
  <>
    <polygon points="-30,-70 30,-70 40,-20 -40,-20" fill={c.base} />
    <polygon points="-24,-48 24,-48 24,-32 -24,-32" fill={c.dark} />
    <rect x="-18" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <rect x="4" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <polygon points="-20,-70 20,-70 14,-88 -14,-88" fill={c.dim} />
  </>
);

const horn = (c: ColorRamp) => (
  <>
    <polygon points="-30,-70 30,-70 40,-20 -40,-20" fill={c.base} />
    <polygon points="-20,-44 20,-44 20,-30 -20,-30" fill={c.dark} />
    <rect x="-16" y="-40" width="32" height="7" fill={c.light} className="visor" />
    <polygon points="-4,-70 4,-70 0,-104" fill={c.dim} />
    <polygon points="-20,-70 20,-70 14,-88 -14,-88" fill={c.dim} />
  </>
);

const wings = (c: ColorRamp) => (
  <>
    <polygon points="-30,-70 30,-70 40,-20 -40,-20" fill={c.base} />
    <polygon points="-24,-48 24,-48 24,-32 -24,-32" fill={c.dark} />
    <rect x="-18" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <rect x="4" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <polygon points="-20,-70 20,-70 14,-88 -14,-88" fill={c.dim} />
    <polygon points="-70,80 -46,74 -44,100 -62,106" fill={c.dim} />
    <polygon points="70,80 46,74 44,100 62,106" fill={c.dim} />
  </>
);

const cannon = (c: ColorRamp) => (
  <>
    <polygon points="-30,-70 30,-70 40,-20 -40,-20" fill={c.base} />
    <polygon points="-24,-48 24,-48 24,-32 -24,-32" fill={c.dark} />
    <rect x="-18" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <rect x="4" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <polygon points="-20,-70 20,-70 14,-88 -14,-88" fill={c.dim} />
    <rect x="42" y="58" width="24" height="34" rx="4" fill={c.dim} />
    <circle cx="66" cy="75" r="6" fill={c.base} />
    <rect x="40" y="52" width="26" height="8" rx="2" fill={c.light} />
  </>
);

const blade = (c: ColorRamp) => (
  <>
    <polygon points="-30,-70 30,-70 40,-20 -40,-20" fill={c.base} />
    <polygon points="-24,-48 24,-48 24,-32 -24,-32" fill={c.dark} />
    <rect x="-18" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <rect x="4" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <polygon points="-20,-70 20,-70 14,-88 -14,-88" fill={c.dim} />
    <rect x="-3" y="-108" width="6" height="24" fill={c.light} />
    <circle cx="0" cy="-112" r="4" fill={c.light} />
  </>
);

const crown = (c: ColorRamp) => (
  <>
    <polygon points="-30,-70 30,-70 40,-20 -40,-20" fill={c.base} />
    <polygon points="-24,-48 24,-48 24,-32 -24,-32" fill={c.dark} />
    <rect x="-18" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <rect x="4" y="-44" width="14" height="8" fill={c.light} className="visor" />
    <polygon points="-20,-70 20,-70 14,-88 -14,-88" fill={c.dim} />
    <polygon points="-28,-70 -36,-88 -24,-80" fill={c.dim} />
    <polygon points="28,-70 36,-88 24,-80" fill={c.dim} />
    <polygon points="0,-70 4,-90 10,-78" fill={c.dim} />
  </>
);

const HEADS: Record<RobotVariant, (c: ColorRamp) => React.ReactNode> = { visor, horn, wings, cannon, blade, crown };

export default function Robot({ c, variant = "visor" }: { c: ColorRamp; variant?: RobotVariant }) {
  return (
    <svg viewBox="-90 -100 180 250">
      <rect x="-14" y="30" width="28" height="90" rx="6" fill={c.dim} />
      <polygon points="-70,80 -50,60 -50,120 -70,140" fill={c.dim} />
      <polygon points="70,80 50,60 50,120 70,140" fill={c.dim} />
      <polygon points="-46,10 46,10 60,90 -60,90" fill={c.base} />
      <circle cx="0" cy="55" r="16" fill={c.light} className="core" style={{ filter: `drop-shadow(0 0 6px ${c.light})` }} />
      <circle cx="0" cy="55" r="8" fill={c.pale} />
      {HEADS[variant](c)}
    </svg>
  );
}
```

- [x] **Step 2: Verify type check**

Run: `npm run build`
Expected: compiles. Current `Robot` call sites (`Arena.tsx` reflections + fighters) omit `variant`, so default `"visor"` keeps them working.

---

### Task 3: Full CSS theme (all three screens)

**Files:**
- Modify: `app/globals.css` (complete rewrite)

**Interfaces:**
- Consumes: nothing.
- Produces: all classes used by Tasks 4–6: `.glitch`, `.pod-scan`, `.stat-line`, `.boot-panel`, `.boot-line`, `.boot-ring`, `.boot-ring-fg`, `.boot-pct`, `.led`, `.hud-readouts`, `.screen-in` animation, `.btn-charge`. Keeps every existing selector working so the app still functions before Tasks 4–6 land.

- [x] **Step 1: Replace `app/globals.css` with the content below**

```css
:root {
  --bg: #04060b;
  --panel: #0a1018;
  --panel2: #0e1624;
  --line: #1a2a3a;
  --neon: #00f0ff;
  --neon2: #ff2e88;
  --text: #e8ecec;
  --muted: #7c9296;
}

* {
  box-sizing: border-box;
}

html,
body {
  height: 100%;
  margin: 0;
  overflow: hidden;
}

body {
  color: var(--text);
  font-family: var(--font-inter), sans-serif;
  background:
    radial-gradient(1px 1px at 20% 30%, rgba(255, 255, 255, 0.5) 0, transparent 100%),
    radial-gradient(1px 1px at 70% 60%, rgba(255, 255, 255, 0.35) 0, transparent 100%),
    radial-gradient(1.5px 1.5px at 40% 80%, rgba(255, 255, 255, 0.4) 0, transparent 100%),
    radial-gradient(1px 1px at 85% 15%, rgba(255, 255, 255, 0.3) 0, transparent 100%),
    radial-gradient(1px 1px at 55% 45%, rgba(255, 255, 255, 0.3) 0, transparent 100%),
    radial-gradient(1px 1px at 10% 75%, rgba(255, 255, 255, 0.3) 0, transparent 100%),
    radial-gradient(ellipse at 50% 0%, #0a1a2e 0%, var(--bg) 60%);
}

body::after {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 240, 255, 0.02) 0px,
    rgba(0, 240, 255, 0.02) 1px,
    transparent 1px,
    transparent 4px
  );
  opacity: 0.5;
  z-index: 60;
}

button {
  font-family: inherit;
  border: none;
  color: inherit;
}

.letterbox {
  position: fixed;
  left: 0;
  right: 0;
  height: 5vh;
  background: #000;
  z-index: 50;
  pointer-events: none;
}
.letterbox.top {
  top: 0;
  border-bottom: 1px solid rgba(0, 240, 255, 0.25);
}
.letterbox.bottom {
  bottom: 0;
  border-top: 1px solid rgba(255, 46, 136, 0.25);
}

.app {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6vh 20px;
}

.screen {
  display: none;
  width: 100%;
  max-width: 960px;
  flex-direction: column;
  align-items: center;
}
.screen.active {
  display: flex;
  animation: screen-in 0.35s ease;
}
@keyframes screen-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.brand {
  font-family: var(--font-bebas), sans-serif;
  font-size: clamp(32px, 5vw, 52px);
  letter-spacing: 4px;
  margin: 0 0 6px;
  text-shadow: 0 0 20px rgba(0, 240, 255, 0.35), 0 0 34px rgba(255, 46, 136, 0.15);
  position: relative;
}
.glitch {
  position: relative;
  display: inline-block;
}
.glitch::before,
.glitch::after {
  content: attr(data-text);
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  overflow: hidden;
  opacity: 0.8;
}
.glitch::before {
  color: var(--neon);
  clip-path: inset(40% 0 40% 0);
  animation: glitch-a 3.2s steps(2, end) infinite;
}
.glitch::after {
  color: var(--neon2);
  clip-path: inset(10% 0 70% 0);
  animation: glitch-b 3.2s steps(2, end) infinite;
}
@keyframes glitch-a {
  0%, 92%, 100% { transform: translate(0, 0); clip-path: inset(40% 0 40% 0); }
  94% { transform: translate(-3px, 1px); clip-path: inset(20% 0 60% 0); }
  96% { transform: translate(3px, -1px); clip-path: inset(60% 0 10% 0); }
}
@keyframes glitch-b {
  0%, 92%, 100% { transform: translate(0, 0); clip-path: inset(10% 0 70% 0); }
  95% { transform: translate(3px, -2px); clip-path: inset(30% 0 40% 0); }
  97% { transform: translate(-3px, 2px); clip-path: inset(70% 0 5% 0); }
}

.tagline {
  color: var(--muted);
  font-size: 13px;
  letter-spacing: 1px;
  margin: 0 0 40px;
  font-family: var(--font-orbitron), sans-serif;
}

/* ---------- select screen ---------- */
.pickers {
  display: flex;
  align-items: center;
  gap: 28px;
  width: 100%;
  justify-content: center;
  flex-wrap: wrap;
}
.picker-card {
  width: 260px;
  background: linear-gradient(160deg, var(--panel2), var(--panel));
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 20px;
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(8px);
  box-shadow: 0 0 24px rgba(0, 240, 255, 0.05);
}
.picker-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
}
.picker-card.left::before {
  background: var(--swatch-a, #5dcaa5);
  box-shadow: 0 0 12px var(--swatch-a, #5dcaa5);
}
.picker-card.right::before {
  background: var(--swatch-b, #f0997b);
  box-shadow: 0 0 12px var(--swatch-b, #f0997b);
}
.pod-scan {
  position: absolute;
  left: 0;
  right: 0;
  height: 40%;
  top: -40%;
  background: linear-gradient(to bottom, transparent, rgba(0, 240, 255, 0.06), transparent);
  pointer-events: none;
  transition: top 0.6s ease;
}
.picker-card:hover .pod-scan {
  top: 100%;
}
.picker-label {
  font-family: var(--font-orbitron), sans-serif;
  font-size: 11px;
  letter-spacing: 2px;
  color: var(--muted);
  margin-bottom: 12px;
}
.swatch-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.swatch {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 0 16px currentColor inset;
  animation: swatch-spin 12s linear infinite;
}
@keyframes swatch-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
.stat-line {
  font-family: var(--font-orbitron), sans-serif;
  font-size: 9px;
  letter-spacing: 1px;
  color: var(--muted);
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}
.stat-line b {
  color: var(--text);
}
select {
  width: 100%;
  background: #0c1420;
  color: var(--text);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 10px 12px;
  font-family: var(--font-bebas), sans-serif;
  font-size: 17px;
  letter-spacing: 1px;
  color-scheme: dark;
}
select:focus {
  outline: none;
  border-color: var(--neon);
  box-shadow: 0 0 12px rgba(0, 240, 255, 0.3);
}
.vs-mid {
  font-family: var(--font-bebas), sans-serif;
  font-size: 28px;
  color: var(--muted);
  text-shadow: 0 0 12px rgba(255, 46, 136, 0.6);
}

.enter-btn {
  margin-top: 40px;
  font-family: var(--font-bebas), sans-serif;
  letter-spacing: 3px;
  font-size: 20px;
  background: var(--text);
  color: #0b1416;
  border: none;
  padding: 16px 48px;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 0 30px rgba(255, 255, 255, 0.18);
  position: relative;
  overflow: hidden;
}
.enter-btn:hover {
  background: #fff;
}
.btn-charge {
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, transparent 30%, rgba(255, 46, 136, 0.5) 50%, transparent 70%);
  transform: translateX(-100%);
  transition: transform 0.4s ease;
}
.enter-btn:hover .btn-charge {
  transform: translateX(100%);
}

/* ---------- loading screen ---------- */
.boot-panel {
  width: 100%;
  max-width: 560px;
  background: linear-gradient(160deg, var(--panel2), var(--panel));
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 20px 24px;
  backdrop-filter: blur(8px);
  box-shadow: 0 0 30px rgba(0, 240, 255, 0.08);
  position: relative;
}
.boot-panel::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 60%;
  height: 1px;
  background: linear-gradient(to right, var(--neon), transparent);
}
.boot-title {
  font-family: var(--font-orbitron), sans-serif;
  font-size: 11px;
  letter-spacing: 3px;
  color: var(--neon);
  margin-bottom: 14px;
}
.boot-line {
  font-family: var(--font-orbitron), sans-serif;
  font-size: 12px;
  letter-spacing: 0.5px;
  color: var(--text);
  min-height: 16px;
  white-space: pre-wrap;
}
.boot-line::after {
  content: "_";
  color: var(--neon);
  animation: cursor-blink 0.8s steps(1) infinite;
}
@keyframes cursor-blink {
  50% {
    opacity: 0;
  }
}
.boot-ring-wrap {
  position: relative;
  width: 130px;
  height: 130px;
  margin-top: 24px;
}
.boot-ring {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}
.boot-ring-bg {
  fill: none;
  stroke: var(--line);
  stroke-width: 6;
}
.boot-ring-fg {
  fill: none;
  stroke: var(--neon);
  stroke-width: 6;
  stroke-linecap: round;
  stroke-dasharray: 326.7;
  stroke-dashoffset: 326.7;
  filter: drop-shadow(0 0 6px var(--neon));
}
.boot-pct {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-orbitron), sans-serif;
  font-size: 20px;
  color: var(--text);
}

.countdown {
  position: absolute;
  font-family: var(--font-bebas), sans-serif;
  font-size: min(30vw, 220px);
  color: #fff;
  opacity: 0;
  text-shadow: 0 0 40px rgba(0, 240, 255, 0.6), 0 0 40px rgba(255, 46, 136, 0.6);
  pointer-events: none;
}

/* ---------- battle screen ---------- */
.arena-frame {
  position: relative;
  width: 100%;
  border-radius: 22px;
  padding: 1px;
  background: linear-gradient(135deg, var(--frame-a, rgba(0, 240, 255, 0.6)), rgba(34, 48, 52, 0) 35%, rgba(34, 48, 52, 0) 65%, var(--frame-b, rgba(255, 46, 136, 0.6)));
  box-shadow: 0 0 50px rgba(0, 0, 0, 0.2), 0 20px 60px rgba(0, 0, 0, 0.5);
}
.corner {
  position: absolute;
  width: 26px;
  height: 26px;
  opacity: 0.9;
  pointer-events: none;
  z-index: 3;
}
.corner.tl {
  top: 10px;
  left: 10px;
  border-top: 2px solid var(--c-a, #5dcaa5);
  border-left: 2px solid var(--c-a, #5dcaa5);
}
.corner.tr {
  top: 10px;
  right: 10px;
  border-top: 2px solid var(--c-b, #f0997b);
  border-right: 2px solid var(--c-b, #f0997b);
}
.corner.bl {
  bottom: 10px;
  left: 10px;
  border-bottom: 2px solid var(--c-a, #5dcaa5);
  border-left: 2px solid var(--c-a, #5dcaa5);
}
.corner.br {
  bottom: 10px;
  right: 10px;
  border-bottom: 2px solid var(--c-b, #f0997b);
  border-right: 2px solid var(--c-b, #f0997b);
}
.hud-tag {
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  font-family: var(--font-orbitron), sans-serif;
  font-size: 11px;
  letter-spacing: 3px;
  color: var(--muted);
  z-index: 3;
  opacity: 0.7;
}
.hud-tag::before {
  content: "● ";
  color: var(--neon);
  animation: led-blink 1.4s steps(1) infinite;
}
@keyframes led-blink {
  50% {
    opacity: 0.2;
  }
}

.arena {
  position: relative;
  border-radius: 21px;
  background: var(--panel);
  padding: 26px 24px 30px;
  overflow: hidden;
}

.scanline {
  position: absolute;
  left: 0;
  right: 0;
  height: 110px;
  top: -110px;
  background: linear-gradient(to bottom, transparent, rgba(0, 240, 255, 0.06), transparent);
  pointer-events: none;
  animation: scan-move 5s linear infinite;
  z-index: 2;
}
@keyframes scan-move {
  0% {
    top: -110px;
  }
  100% {
    top: 600px;
  }
}

.hud {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  position: relative;
  z-index: 3;
}
.fighter-hud {
  width: 44%;
}
.fighter-hud.right {
  text-align: right;
}
.name {
  font-family: var(--font-bebas), sans-serif;
  font-size: 22px;
  letter-spacing: 1px;
}
.hud-readouts {
  display: flex;
  gap: 10px;
  margin-top: 4px;
  font-family: var(--font-orbitron), sans-serif;
  font-size: 9px;
  letter-spacing: 1px;
  color: var(--muted);
}
.fighter-hud.right .hud-readouts {
  justify-content: flex-end;
}
.hud-readouts b {
  color: var(--text);
}
.bar-track {
  height: 14px;
  border-radius: 4px;
  background: #0f1a1d;
  border: 1px solid var(--line);
  overflow: hidden;
  margin-top: 6px;
  box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.5);
}
.bar-fill {
  height: 100%;
  width: 100%;
}
.right .bar-track {
  direction: rtl;
}

.vs-badge {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #111c20;
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-bebas), sans-serif;
  font-size: 18px;
  color: var(--text);
  flex-shrink: 0;
  margin-top: 2px;
  position: relative;
}
.vs-ring {
  position: absolute;
  inset: -8px;
  border-radius: 50%;
  border: 1px dashed rgba(0, 240, 255, 0.3);
  animation: ring-spin 12s linear infinite;
}
@keyframes ring-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.stage {
  position: relative;
  height: min(46vh, 300px);
  margin-top: 22px;
  z-index: 1;
}
.ring-glow {
  position: absolute;
  left: 50%;
  top: 66%;
  width: 60%;
  height: 280px;
  transform: translate(-50%, -50%);
  background: radial-gradient(circle, rgba(150, 170, 170, 0.1), transparent 70%);
  filter: blur(6px);
  pointer-events: none;
}
.spotlight {
  position: absolute;
  top: -40px;
  width: 200px;
  height: 340px;
  clip-path: polygon(46% 0, 54% 0, 100% 100%, 0% 100%);
  opacity: 0.16;
  mix-blend-mode: screen;
  pointer-events: none;
  animation: spotlight-flicker 3.6s ease-in-out infinite;
}
.spotlight.left {
  left: 2%;
}
.spotlight.right {
  right: 2%;
  animation-delay: 1.1s;
}
@keyframes spotlight-flicker {
  0%,
  100% {
    opacity: 0.12;
  }
  50% {
    opacity: 0.22;
  }
}

.ring-floor {
  position: absolute;
  left: -60px;
  right: -60px;
  bottom: -16px;
  height: 170px;
  background-image: linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px);
  background-size: 42px 42px;
  transform: perspective(280px) rotateX(58deg);
  transform-origin: bottom;
  opacity: 0.4;
  -webkit-mask-image: linear-gradient(to top, black, transparent);
  mask-image: linear-gradient(to top, black, transparent);
  animation: grid-scroll 3s linear infinite;
}
@keyframes grid-scroll {
  from {
    background-position: 0 0, 0 0;
  }
  to {
    background-position: 0 42px, 42px 0;
  }
}

.floor {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--line);
  z-index: 1;
}

.reflection {
  position: absolute;
  bottom: 0px;
  width: 150px;
  height: 150px;
  overflow: hidden;
  opacity: 0.2;
  pointer-events: none;
  filter: blur(1px);
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.55), transparent 75%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.55), transparent 75%);
}
.reflection svg {
  width: 150px;
  height: 250px;
  transform: scaleY(-1);
  display: block;
}
.reflection.left {
  left: 8%;
}
.reflection.right {
  right: 8%;
}
.reflection.right svg {
  transform: scaleY(-1) scaleX(-1);
}

.fighter {
  position: absolute;
  bottom: 2px;
  width: 150px;
  height: 250px;
  z-index: 2;
}
.fighter.left {
  left: 8%;
}
.fighter.right {
  right: 8%;
  transform: scaleX(-1);
}
.fighter svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

.embers {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 1;
}
.ember {
  position: absolute;
  bottom: -10px;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  animation-name: ember-rise;
  animation-timing-function: ease-out;
  animation-iteration-count: infinite;
}
@keyframes ember-rise {
  0% {
    transform: translateY(0) translateX(0);
    opacity: 0;
  }
  12% {
    opacity: 0.7;
  }
  100% {
    transform: translateY(-220px) translateX(var(--drift, 18px));
    opacity: 0;
  }
}

.impact-flash {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  opacity: 0;
  pointer-events: none;
  mix-blend-mode: overlay;
  z-index: 4;
}
.particles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 4;
}
.spark {
  position: absolute;
  width: 6px;
  height: 6px;
  border-radius: 1px;
  background: #fff;
  opacity: 0;
}
.shockwave {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid #fff;
  opacity: 0;
  pointer-events: none;
  z-index: 4;
}

.center-text {
  position: absolute;
  top: 44%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: var(--font-bebas), sans-serif;
  font-size: clamp(36px, 7vw, 64px);
  letter-spacing: 3px;
  color: #fff;
  opacity: 0;
  pointer-events: none;
  text-shadow: 0 0 30px rgba(0, 240, 255, 0.5), 0 0 30px rgba(255, 46, 136, 0.5);
  z-index: 5;
  text-align: center;
  white-space: nowrap;
}

.winner-panel {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  background: rgba(4, 6, 11, 0.6);
  opacity: 0;
  pointer-events: none;
  z-index: 6;
  backdrop-filter: blur(4px);
}
.winner-panel.show {
  pointer-events: auto;
}
.winner-actions {
  display: flex;
  gap: 14px;
}
.ghost-btn {
  font-family: var(--font-bebas), sans-serif;
  letter-spacing: 2px;
  font-size: 15px;
  background: transparent;
  color: var(--text);
  border: 1px solid var(--line);
  padding: 10px 22px;
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.ghost-btn:hover {
  border-color: var(--neon);
  box-shadow: 0 0 12px rgba(0, 240, 255, 0.3);
}

.log {
  margin-top: 10px;
  font-size: 12px;
  color: var(--muted);
  text-align: center;
  min-height: 16px;
  font-family: var(--font-orbitron), sans-serif;
  letter-spacing: 0.5px;
}
```

- [x] **Step 2: Verify build + visual**

Run: `npm run build`
Expected: compiles. Then `npm run dev`, open http://localhost:3000 — app still works (select → loading bars → battle), now with neon palette, glitch-capable title hooks, pod scan, ring, boot classes present but inert until Tasks 4–6 render them.

---

### Task 4: Select screen — glitch title, pod scan, stats

**Files:**
- Modify: `components/SelectScreen.tsx`

**Interfaces:**
- Consumes: `MODELS`, `RAMPS` from `@/data/fighters`; CSS classes from Task 3 (`.glitch`, `.pod-scan`, `.stat-line`, `.btn-charge`).
- Produces: unchanged `onEnter(aId, bId)` signature.

- [x] **Step 1: Replace `components/SelectScreen.tsx` with the content below**

```tsx
"use client";

import { useState } from "react";
import { MODELS, RAMPS } from "@/data/fighters";

export default function SelectScreen({ onEnter }: { onEnter: (aId: string, bId: string) => void }) {
  const [aId, setAId] = useState(MODELS[0].id);
  const [bId, setBId] = useState(MODELS[1].id);
  const modelA = MODELS.find((m) => m.id === aId)!;
  const modelB = MODELS.find((m) => m.id === bId)!;
  const colorA = RAMPS[modelA.ramp].light;
  const colorB = RAMPS[modelB.ramp].light;

  return (
    <div className="screen active">
      <h1 className="brand">
        <span className="glitch" data-text="MODEL ARENA">
          MODEL ARENA
        </span>
      </h1>
      <p className="tagline">CHOOSE YOUR FIGHTERS</p>
      <div className="pickers">
        <div className="picker-card left" style={{ ["--swatch-a" as string]: colorA }}>
          <div className="pod-scan"></div>
          <div className="picker-label">FIGHTER A</div>
          <div className="swatch-row">
            <div className="swatch" style={{ background: colorA, color: colorA }}></div>
          </div>
          <div className="stat-line">
            <span>
              PWR <b>{modelA.stats.pwr}</b>
            </span>
            <span>
              ARM <b>{modelA.stats.arm}</b>
            </span>
            <span>
              SPD <b>{modelA.stats.spd}</b>
            </span>
          </div>
          <select value={aId} onChange={(e) => setAId(e.target.value)}>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="vs-mid">VS</div>
        <div className="picker-card right" style={{ ["--swatch-b" as string]: colorB }}>
          <div className="pod-scan"></div>
          <div className="picker-label">FIGHTER B</div>
          <div className="swatch-row">
            <div className="swatch" style={{ background: colorB, color: colorB }}></div>
          </div>
          <div className="stat-line">
            <span>
              PWR <b>{modelB.stats.pwr}</b>
            </span>
            <span>
              ARM <b>{modelB.stats.arm}</b>
            </span>
            <span>
              SPD <b>{modelB.stats.spd}</b>
            </span>
          </div>
          <select value={bId} onChange={(e) => setBId(e.target.value)}>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <button className="enter-btn" onClick={() => onEnter(aId, bId)}>
        <span className="btn-charge"></span>
        ENTER ARENA
      </button>
    </div>
  );
}
```

- [x] **Step 2: Verify visually**

Run: `npm run dev`, open http://localhost:3000. Expect glitch title (RGB-split flicker every ~3s), hover scan sweep on pods, stats row, spinning swatch ring, charge sweep on button hover. Selecting different fighters updates stats.

---

### Task 5: Loading screen — GSAP system boot sequence

**Files:**
- Modify: `components/LoadingScreen.tsx` (complete rewrite)

**Interfaces:**
- Consumes: `Fighter` from `@/data/fighters`, `playBeep` from `@/lib/audio`, CSS classes from Task 3 (`.boot-panel`, `.boot-title`, `.boot-line`, `.boot-ring-wrap`, `.boot-ring`, `.boot-ring-bg`, `.boot-ring-fg`, `.boot-pct`, `.countdown`).
- Produces: unchanged `onDone()` callback invocation after boot + countdown finishes. `FightApp` does not change.

- [x] **Step 1: Replace `components/LoadingScreen.tsx` with the content below**

```tsx
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { playBeep } from "@/lib/audio";
import type { Fighter } from "@/data/fighters";

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function typeInto(el: HTMLElement, text: string, speed = 26) {
  return new Promise<void>((resolve) => {
    let i = 0;
    const iv = setInterval(() => {
      i++;
      el.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(iv);
        resolve();
      }
    }, speed);
  });
}

export default function LoadingScreen({ a, b, onDone }: { a: Fighter; b: Fighter; onDone: () => void }) {
  const termRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let cancelledOnDone = false;

    const countdown = () => {
      const el = document.createElement("div");
      el.className = "countdown";
      document.body.appendChild(el);
      const seq = ["3", "2", "1", "FIGHT!"];
      let i = 0;
      const step = () => {
        if (cancelled) {
          el.remove();
          return;
        }
        if (i >= seq.length) {
          el.remove();
          if (!cancelledOnDone) {
            cancelledOnDone = true;
            onDone();
          }
          return;
        }
        el.textContent = seq[i];
        playBeep(i === seq.length - 1 ? 500 : 300);
        gsap.fromTo(el, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)" });
        gsap.to(el, { opacity: 0, duration: 0.25, delay: 0.45 });
        i++;
        setTimeout(step, 650);
      };
      step();
    };

    const boot = async () => {
      const term = termRef.current!;
      const ring = ringRef.current!;
      const pct = pctRef.current!;
      term.innerHTML = "";

      const lines = [
        "> BOOTING " + a.name + " ...",
        "> LINKING NEURAL NET ...",
        "> CALIBRATING WEAPON SYSTEMS ...",
        "> BOOTING " + b.name + " ...",
        "> SYNC COMPLETE.",
      ];

      const progress = { pct: 0 };
      gsap.to(progress, {
        pct: 100,
        duration: 2.8,
        ease: "power1.inOut",
        onUpdate: () => {
          const dash = 326.7 * (1 - progress.pct / 100);
          gsap.set(ring, { attr: { "stroke-dashoffset": dash } });
          pct.textContent = Math.round(progress.pct) + "%";
        },
      });

      for (let li = 0; li < lines.length; li++) {
        if (cancelled) return;
        const row = document.createElement("div");
        row.className = "boot-line";
        term.appendChild(row);
        await typeInto(row, lines[li], li === lines.length - 1 ? 18 : 26);
        await sleep(li === lines.length - 1 ? 350 : 200);
      }

      await sleep(400);
      if (cancelled) return;
      countdown();
    };

    boot();

    return () => {
      cancelled = true;
      gsap.killTweensOf(document.querySelectorAll(".boot-line, .countdown, .boot-ring-fg"));
    };
  }, [onDone, a, b]);

  return (
    <div className="screen active">
      <div className="boot-panel">
        <div className="boot-title">SYSTEM BOOT</div>
        <div ref={termRef}></div>
        <div className="boot-ring-wrap">
          <svg className="boot-ring" viewBox="0 0 130 130">
            <circle className="boot-ring-bg" cx="65" cy="65" r="52"></circle>
            <circle className="boot-ring-fg" ref={ringRef} cx="65" cy="65" r="52"></circle>
          </svg>
          <div className="boot-pct" ref={pctRef}>
            0%
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [x] **Step 2: Verify visually**

Run: `npm run dev`, open http://localhost:3000, click ENTER ARENA. Expect terminal lines type out one by one, ring fills to 100%, then glitchy 3-2-1-FIGHT countdown, then battle. REMATCH re-runs the boot sequence.

---

### Task 6: Arena — neon HUD readouts, robot variants, damage flash

**Files:**
- Modify: `components/Arena.tsx`

**Interfaces:**
- Consumes: `Fighter` now has `variant` and `stats`; `<Robot c={} variant={} />` from Task 2; CSS classes from Task 3 (`.hud-readouts`).
- Produces: unchanged component props `{ a, b, onRematch, onNewFighters }`.

- [x] **Step 1: Pass variant to the four `<Robot>` renders**

In `components/Arena.tsx`, update each `<Robot>` to pass `variant`. The two main fighters:

```tsx
<div className="fighter left" ref={fighterLeftEl}>
  <Robot c={a.colors} variant={a.variant} />
</div>
<div className="fighter right" ref={fighterRightEl}>
  <Robot c={b.colors} variant={b.variant} />
</div>
```

And the two reflections:

```tsx
<div className="reflection left">
  <Robot c={a.colors} variant={a.variant} />
</div>
<div className="reflection right">
  <Robot c={b.colors} variant={b.variant} />
</div>
```

- [x] **Step 2: Add HUD stat readouts under each fighter name**

After the left name div (line 179, `</div>` closing `.name`), insert:

```tsx
<div className="hud-readouts">
  <span>
    PWR <b>{a.stats.pwr}</b>
  </span>
  <span>
    ARM <b>{a.stats.arm}</b>
  </span>
  <span>
    SPD <b>{a.stats.spd}</b>
  </span>
</div>
```

After the right name div (the one with `{b.name}`), insert:

```tsx
<div className="hud-readouts">
  <span>
    PWR <b>{b.stats.pwr}</b>
  </span>
  <span>
    ARM <b>{b.stats.arm}</b>
  </span>
  <span>
    SPD <b>{b.stats.spd}</b>
  </span>
</div>
```

- [x] **Step 3: Add damage flash + bar shake to the attack timeline**

In `attack()`, inside the `.call(...)` block that already does `playPunch` and particle spawns (line 77–80), append two more effects after the existing `spawnParticles` calls:

```ts
gsap.fromTo(
  defenderBar,
  { x: -6 },
  { x: 0, duration: 0.18, ease: "power2.out", onComplete: () => gsap.set(defenderBar, { x: 0 }) }
);
gsap.fromTo(
  defenderBar,
  { opacity: 1 },
  { opacity: 0.4, duration: 0.06, yoyo: true, repeat: 2, onComplete: () => gsap.set(defenderBar, { opacity: 1 }) }
);
```

- [x] **Step 4: Verify build + end-to-end fight**

Run: `npm run build`
Expected: compiles, no type errors.

Then `npm run dev` and run a full fight: select → boot → battle → K.O. → REMATCH → NEW FIGHTERS. Confirm: distinct robot silhouettes per model (visor/horn/wings/cannon/blade/crown), HUD readouts, neon styling, damage flash on hit, everything else unchanged.

---

## Self-Review

**Spec coverage:**
- Palette + ambient background + glass panels → Task 3 (theme tokens, `body::after` scanline, `backdrop-filter`, neon borders/glow).
- Glitch title → Task 3 CSS `.glitch` + Task 4 markup.
- Deployment pods (corner brackets, hover scan, spinning ring, stats) → Task 3 `.pod-scan`/`.swatch`/`.stat-line` + Task 4 markup.
- ENTER ARENA charge effect → Task 3 `.btn-charge` + Task 4 markup.
- Boot loading sequence (typed lines, progress ring, glitch countdown) → Task 5.
- Neon battle HUD + readouts → Task 3 `.hud-readouts`/`.hud-tag` LED + Task 6.
- Robot neon glow + per-model variant silhouettes → Task 2 + Task 6 wiring.
- Damage flash/shake on HP bar → Task 6 Step 3.
- No behavior changes, no new deps, `.core` preserved → Tasks 2/6; confirmed in review.

**Placeholder scan:** none — every step has full code.

**Type consistency:** `RobotVariant`/`RobotStats` defined once in Task 1; used in Task 2 (`Robot` prop), Task 4 (`model.stats`), Task 6 (`a.variant`, `a.stats`). `Fighter` gains `variant`+`stats` in Task 1; `fighterFrom` populates them; no other code constructs `Fighter`. Ring circumference constant `326.7` matches `r=52` (`2π·52≈326.7`) used in both CSS and Task 5 code.

**Gap found and fixed during review:** Task 5 originally reused the old `.countdown` element inside the screen; since the countdown must overlay the whole viewport and the boot panel uses new layout, it now appends `.countdown` to `document.body` and removes it on completion/unmount (mirrors how `Effects.tsx` already appends ghosts to `body`).
