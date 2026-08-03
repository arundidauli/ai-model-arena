# Anime Mech Impact Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **STATUS (2026-08-03): IMPLEMENTED, then SUPERSEDED.** All four tasks below were built and shipped. A later rewrite replaced `Robot.tsx` with `Character.tsx` (6 anime archetypes: hero/samurai/archer/mage/brawler/kunoichi), converted the battle from a random auto-fight to **turn-based combat** (player picks LIGHT/HEAVY/SPECIAL in `Arena.tsx`), replaced the dropdown selectors with **clickable roster cards**, added **responsive media queries** for small screens, and beefed the impact choreography with anticipation lag, snap knockback, and motion blur. Treat the file/code references below as historical.

**Goal:** Give the fighters fully distinct anime-mech silhouettes, make every hit an anime-impact sequence (windup → launch → impact frame → recoil, with leaping heavy blows), and re-skin the UI as heavy industrial mech instead of clean "Jarvis" glass.

**Architecture:** Three coordinated changes that stay entirely in the existing SVG + GSAP architecture. `Robot.tsx` renders six unique full-body mechs keyed by the existing `variant`. `Effects.tsx` gains two small GSAP helpers (speed lines, landing dust). `Arena.tsx`'s `attack()` becomes a four-beat anime choreography with an if/else heavy-vs-light branch. `globals.css` swaps rounded glass for riveted angular panels, warning stripes, and a grime grid. No new dependencies, no data-shape changes, no battle-logic changes.

**Tech Stack:** Next.js 16 (App Router, TypeScript, Turbopack), React 19, GSAP (npm, driving DOM refs — not React state).

## Global Constraints

- No new npm dependencies. GSAP + `@gsap/react` only.
- The `className="core"` circle in `Robot.tsx` MUST stay centered at `cy=55` — `Arena.tsx` queries it via `querySelector<SVGCircleElement>(".core")` for HP dimming.
- `Robot` component signature unchanged: `({ c, variant = "visor" }: { c: ColorRamp; variant?: RobotVariant })`.
- `attack()` signature unchanged: `(attackerEl, defenderEl, defenderCore, defenderBar, defenderSide, damage, defenderHpAfter, defenderColor, otherColor)`.
- Battle behavior unchanged: random attacker, `randomDamage()` 10–28, same `runRound`/`afterRound`, same HP math, same audio calls (`playWhoosh`, `playPunch`, `playKO`), same screen flow.
- No test framework. Verification is `npm run build` (type check) + manual browser fight.
- A stale dev server may hold port 3000; use `npm run dev -- -p 3001` if so.

---

### Task 1: Effects — speed lines + landing dust

**Files:**
- Modify: `components/Effects.tsx` (append two exports after `spawnGhost`)
- Modify: `app/globals.css` (insert two rules after the `.shockwave` rule, ~line 815)

**Interfaces:**
- Consumes: `gsap`, `document` (already imported/available).
- Produces: `spawnSpeedLines(container: HTMLElement, dir: 1 | -1): void` — motion-trail streaks flying behind the attacker during a launch; and `spawnLandingDust(container: HTMLElement, xPct: number): void` — a dust puff at the landing point. Both self-remove their DOM on completion. Task 3 consumes both.

- [x] **Step 1: Add the two helpers to `components/Effects.tsx`**

Append after the `spawnGhost` function (after line 64):

```tsx
export function spawnSpeedLines(container: HTMLElement, dir: 1 | -1) {
  for (let i = 0; i < 6; i++) {
    const s = document.createElement("div");
    s.className = "speed-line";
    s.style.left = (dir === 1 ? 8 : 78) + Math.random() * 14 + "%";
    s.style.top = 30 + Math.random() * 30 + "%";
    container.appendChild(s);
    gsap.fromTo(
      s,
      { opacity: 0.8, x: 40 * dir },
      { opacity: 0, x: -70 * dir, duration: 0.25, ease: "power1.out", onComplete: () => s.remove() }
    );
  }
}

export function spawnLandingDust(container: HTMLElement, xPct: number) {
  for (let i = 0; i < 8; i++) {
    const p = document.createElement("div");
    p.className = "landing-dust";
    p.style.left = xPct + "%";
    p.style.top = 72 + Math.random() * 10 + "%";
    container.appendChild(p);
    gsap.fromTo(
      p,
      { opacity: 0.6, scale: 0.3, x: 0 },
      { opacity: 0, scale: 1.6, x: (Math.random() - 0.5) * 40, duration: 0.5, ease: "power2.out", onComplete: () => p.remove() }
    );
  }
}
```

- [x] **Step 2: Add the CSS for both classes to `app/globals.css`**

Insert immediately after the `.shockwave` rule (line 815):

```css
.speed-line {
  position: absolute;
  width: 48px;
  height: 3px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, #fff);
  opacity: 0;
  pointer-events: none;
  z-index: 4;
}
.landing-dust {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(154, 139, 122, 0.8), transparent 70%);
  opacity: 0;
  pointer-events: none;
  z-index: 3;
}
```

- [x] **Step 3: Verify build**

Run: `npm run build`
Expected: compile + TypeScript pass, no errors.

- [x] **Step 4: Commit**

```bash
git add components/Effects.tsx app/globals.css
git commit -m "feat: speed-line and landing-dust effect helpers"
```

---

### Task 2: Robot — six distinct mech silhouettes

**Files:**
- Replace: `components/Robot.tsx` (entire file)

**Interfaces:**
- Consumes: `ColorRamp`, `RobotVariant` from `@/data/fighters` (unchanged shape).
- Produces: `Robot({ c, variant = "visor" })` — same props/return. Each `RobotVariant` key now renders a full unique body. `.core` circle stays at `cy=55`, `r=16`, with inner `r=8` pale circle drawn after the body so the glow sits on the chest. Later tasks rely on this component unchanged.

- [x] **Step 1: Replace the entire file `components/Robot.tsx`**

Delete the current content and write exactly this:

```tsx
import type { ColorRamp, RobotVariant } from "@/data/fighters";

const visor = (c: ColorRamp) => (
  <>
    <polygon points="-26,10 26,10 34,92 -34,92" fill={c.base} />
    <polygon points="-18,18 18,18 22,72 -22,72" fill={c.dim} />
    <polygon points="-12,28 12,28 12,66 -12,66" fill={c.dark} />
    <polygon points="-38,22 -24,18 -26,86 -42,84" fill={c.base} />
    <polygon points="38,22 24,18 26,86 42,84" fill={c.base} />
    <polygon points="-34,8 -20,2 -20,26 -34,30" fill={c.dim} />
    <polygon points="34,8 20,2 20,26 34,30" fill={c.dim} />
    <circle cx="-34" cy="12" r="2" fill={c.light} />
    <circle cx="34" cy="12" r="2" fill={c.light} />
    <polygon points="-24,-78 24,-78 30,-28 -30,-28" fill={c.base} />
    <polygon points="-18,-52 18,-52 18,-38 -18,-38" fill={c.light} />
    <polygon points="-16,-78 16,-78 10,-94 -10,-94" fill={c.dim} />
    <polygon points="-26,-78 -34,-92 -22,-84" fill={c.dim} />
    <polygon points="26,-78 34,-92 22,-84" fill={c.dim} />
    <circle cx="0" cy="-88" r="2" fill={c.light} />
  </>
);

const horn = (c: ColorRamp) => (
  <>
    <polygon points="-40,8 40,8 48,94 -48,94" fill={c.base} />
    <polygon points="-30,18 30,18 36,76 -36,76" fill={c.dim} />
    <rect x="-26" y="40" width="52" height="6" fill={c.dark} />
    <circle cx="-52" cy="10" r="16" fill={c.dim} />
    <circle cx="52" cy="10" r="16" fill={c.dim} />
    <circle cx="-52" cy="10" r="8" fill={c.dark} />
    <circle cx="52" cy="10" r="8" fill={c.dark} />
    <polygon points="-56,28 -40,24 -44,90 -60,92" fill={c.base} />
    <polygon points="56,28 40,24 44,90 60,92" fill={c.base} />
    <circle cx="-52" cy="34" r="2" fill={c.light} />
    <circle cx="52" cy="34" r="2" fill={c.light} />
    <polygon points="-26,-78 26,-78 32,-28 -32,-28" fill={c.base} />
    <rect x="-20" y="-52" width="40" height="10" fill={c.dark} />
    <rect x="-16" y="-48" width="32" height="5" fill={c.light} />
    <polygon points="-6,-78 6,-78 0,-98" fill={c.dim} />
    <polygon points="-20,-78 -30,-96 -10,-88" fill={c.dim} />
    <polygon points="20,-78 30,-96 10,-88" fill={c.dim} />
  </>
);

const wings = (c: ColorRamp) => (
  <>
    <polygon points="-24,12 24,12 30,90 -30,90" fill={c.base} />
    <polygon points="-16,20 16,20 20,70 -20,70" fill={c.dim} />
    <polygon points="-8,30 8,30 8,64 -8,64" fill={c.dark} />
    <polygon points="-46,6 -28,0 -28,26 -46,32" fill={c.dim} />
    <polygon points="46,6 28,0 28,26 46,32" fill={c.dim} />
    <polygon points="-66,26 -48,20 -52,84 -70,86" fill={c.base} />
    <polygon points="66,26 48,20 52,84 70,86" fill={c.base} />
    <polygon points="-58,8 -50,28 -66,16" fill={c.dim} />
    <polygon points="58,8 50,28 66,16" fill={c.dim} />
    <polygon points="70,40 76,24 84,50" fill={c.dim} />
    <polygon points="-22,-80 22,-80 28,-30 -28,-30" fill={c.base} />
    <polygon points="-16,-52 16,-52 16,-38 -16,-38" fill={c.light} />
    <polygon points="-14,-80 14,-80 0,-96" fill={c.dim} />
  </>
);

const cannon = (c: ColorRamp) => (
  <>
    <polygon points="-44,8 44,8 50,94 -50,94" fill={c.base} />
    <polygon points="-34,18 34,18 40,80 -40,80" fill={c.dim} />
    <rect x="-24" y="44" width="48" height="8" fill={c.dark} />
    <polygon points="-56,10 -38,4 -38,34 -56,40" fill={c.dim} />
    <polygon points="40,26 56,20 56,94 40,94" fill={c.dim} />
    <polygon points="56,20 72,30 72,94 56,94" fill={c.dark} />
    <circle cx="72" cy="60" r="10" fill={c.base} />
    <circle cx="72" cy="60" r="5" fill={c.light} />
    <polygon points="-60,34 -44,30 -48,90 -64,92" fill={c.base} />
    <circle cx="-56" cy="14" r="2" fill={c.light} />
    <circle cx="46" cy="16" r="2" fill={c.light} />
    <polygon points="-28,-76 28,-76 34,-26 -34,-26" fill={c.base} />
    <rect x="-22" y="-56" width="44" height="12" fill={c.dark} />
    <rect x="-18" y="-52" width="36" height="6" fill={c.light} />
    <rect x="-22" y="-44" width="44" height="4" fill={c.dim} />
    <polygon points="-12,-76 12,-76 0,-94" fill={c.dim} />
  </>
);

const blade = (c: ColorRamp) => (
  <>
    <polygon points="-30,10 36,10 44,92 -38,92" fill={c.base} />
    <polygon points="-20,20 28,20 34,74 -28,74" fill={c.dim} />
    <polygon points="-12,32 20,32 22,66 -18,66" fill={c.dark} />
    <polygon points="-40,18 -26,12 -28,84 -44,82" fill={c.base} />
    <polygon points="-34,6 -20,0 -20,24 -34,28" fill={c.dim} />
    <path d="M 36,24 Q 58,8 70,-16 L 62,-20 Q 50,4 34,18 Z" fill={c.light} />
    <path d="M 34,18 Q 44,10 52,0 L 46,-2 Q 38,8 30,16 Z" fill={c.dim} />
    <circle cx="-34" cy="10" r="2" fill={c.light} />
    <polygon points="-24,-80 24,-80 30,-30 -30,-30" fill={c.base} />
    <polygon points="-18,-54 18,-54 18,-40 -18,-40" fill={c.light} />
    <polygon points="-18,-80 18,-80 0,-98" fill={c.dim} />
    <polygon points="-22,-80 -30,-94 -16,-88" fill={c.dim} />
  </>
);

const crown = (c: ColorRamp) => (
  <>
    <polygon points="-34,8 34,8 42,94 -42,94" fill={c.base} />
    <polygon points="-26,18 26,18 32,78 -32,78" fill={c.dim} />
    <polygon points="-20,30 20,30 24,70 -24,70" fill={c.dark} />
    <polygon points="-58,4 -38,-4 -34,30 -58,38" fill={c.dim} />
    <polygon points="58,4 38,-4 34,30 58,38" fill={c.dim} />
    <polygon points="-62,22 -44,18 -48,88 -66,90" fill={c.base} />
    <polygon points="62,22 44,18 48,88 66,90" fill={c.base} />
    <circle cx="-56" cy="8" r="2" fill={c.light} />
    <circle cx="56" cy="8" r="2" fill={c.light} />
    <polygon points="-24,-80 24,-80 30,-30 -30,-30" fill={c.base} />
    <polygon points="-18,-54 18,-54 18,-40 -18,-40" fill={c.light} />
    <polygon points="-14,-80 14,-80 22,-96 0,-98 -22,-96" fill={c.dim} />
    <circle cx="0" cy="-94" r="2" fill={c.light} />
  </>
);

const HEADS: Record<RobotVariant, (c: ColorRamp) => React.ReactNode> = { visor, horn, wings, cannon, blade, crown };

export default function Robot({ c, variant = "visor" }: { c: ColorRamp; variant?: RobotVariant }) {
  return (
    <svg viewBox="-90 -100 180 250">
      {HEADS[variant](c)}
      <circle cx="0" cy="55" r="16" fill={c.light} className="core" style={{ filter: `drop-shadow(0 0 6px ${c.light})` }} />
      <circle cx="0" cy="55" r="8" fill={c.pale} />
    </svg>
  );
}
```

- [x] **Step 2: Verify build**

Run: `npm run build`
Expected: compile + TypeScript pass. The `.core` circle is still at `cy=55` with `className="core"`.

- [x] **Step 3: Visual check (optional but recommended)**

Run `npm run dev -- -p 3001`, enter the arena, confirm all six fighters (select each model) show visibly different silhouettes and the chest core glows on top of the torso.

- [x] **Step 4: Commit**

```bash
git add components/Robot.tsx
git commit -m "feat: six distinct mech silhouettes per robot variant"
```

---

### Task 3: Arena — anime impact choreography

**Files:**
- Modify: `components/Arena.tsx:6` (import line)
- Modify: `components/Arena.tsx:47-104` (replace `attack()` body)

**Interfaces:**
- Consumes: `spawnSpeedLines`, `spawnLandingDust` from Task 1; existing `spawnGhost`, `spawnClash`, `spawnParticles`, `hitStop`, `playWhoosh`, `playPunch`, `dimColor`, `randomDamage` (all unchanged).
- Produces: `attack(...)` — same signature, same return type (`gsap.core.Timeline`), now a 4-beat sequence: windup → launch (leap for heavy) → impact frame → recoil. `runRound`/`afterRound`/`useEffect`/JSX untouched.

- [x] **Step 1: Update the Effects import**

In `components/Arena.tsx`, change line 6 from:

```tsx
import { Embers, hitStop, spawnClash, spawnGhost, spawnParticles } from "@/components/Effects";
```

to:

```tsx
import { Embers, hitStop, spawnClash, spawnGhost, spawnLandingDust, spawnParticles, spawnSpeedLines } from "@/components/Effects";
```

- [x] **Step 2: Replace `attack()` with the choreographed version**

Replace the entire `attack(...) { ... }` function (lines 47–104) with exactly this:

```tsx
function attack(
  attackerEl: HTMLDivElement,
  defenderEl: HTMLDivElement,
  defenderCore: SVGCircleElement,
  defenderBar: HTMLDivElement,
  defenderSide: Side,
  damage: number,
  defenderHpAfter: number,
  defenderColor: string,
  otherColor: string
) {
  const tl = gsap.timeline();
  const dir = defenderSide === "right" ? 1 : -1;
  const heavy = damage >= 20;
  const knockback = (heavy ? 52 : 22) + damage * 1.4;
  const shakeAmt = 4 + damage * 0.5;

  // 1. WINDUP — crouch, pull back
  tl.to(attackerEl, { scaleY: 0.85, scaleX: 1.06, y: 8, rotation: -6 * dir, duration: 0.14, ease: "power1.out" })
    .call(() => {
      playWhoosh();
      spawnGhost(attackerEl);
      spawnSpeedLines(particles.current!, dir);
    });

  // 2. LAUNCH — light: grounded dash; heavy: leap arc then slam
  if (heavy) {
    tl.to(attackerEl, { x: 40 * dir, y: -46, rotation: -18 * dir, scaleY: 1, duration: 0.2, ease: "power1.in" })
      .to(attackerEl, { y: 6, rotation: 14 * dir, duration: 0.12, ease: "power2.in" });
  } else {
    tl.to(attackerEl, { x: 40 * dir, y: 0, rotation: 10 * dir, scaleY: 1, duration: 0.12, ease: "power4.in" });
  }

  // 3. IMPACT FRAME — contact FX, freeze, squash
  tl.call(() => {
    spawnGhost(attackerEl);
    spawnClash(particles.current!, defenderColor, otherColor);
    if (heavy) spawnLandingDust(particles.current!, defenderSide === "right" ? 78 : 22);
  })
    .add(hitStop(heavy ? 0.14 : 0.1))
    .call(() => {
      playPunch(damage);
      spawnParticles(particles.current!, defenderSide === "right" ? 74 : 26, 42, defenderColor, heavy ? 22 : 14, 2.2, 20);
      spawnParticles(particles.current!, defenderSide === "right" ? 78 : 22, 92, "#9a8b7a", 6, 1.2, 0);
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
    })
    .to(flash.current, { opacity: heavy ? 0.7 : 0.45, duration: 0.03 }, "<")
    .to(flash.current, { opacity: 0, duration: heavy ? 0.35 : 0.22 }, ">")
    .to(arenaFrame.current, { x: () => (Math.random() - 0.5) * shakeAmt, rotation: () => (Math.random() - 0.5) * (shakeAmt * 0.15), duration: 0.045, repeat: heavy ? 8 : 6, yoyo: true, ease: "none" }, "<")
    .set(arenaFrame.current, { x: 0, rotation: 0 })
    // 4. RECOIL — defender squash + fly back; attacker kick-back
    .to(defenderEl, { scaleX: 1.25, scaleY: 0.75, rotation: 5 * dir, duration: 0.07 }, "<")
    .to(defenderEl, { x: knockback * dir, duration: 0.15, ease: "power2.out" }, "<")
    .to(defenderEl, { scaleX: 1, scaleY: 1, rotation: 0, duration: 0.4, ease: "elastic.out(1,0.45)" })
    .to(defenderEl, { x: 0, duration: 0.45, ease: "power3.out" }, "<")
    .to(defenderCore, { attr: { fill: dimColor(defenderColor, defenderHpAfter) }, duration: 0.4 }, "<")
    .to(attackerEl, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 0.35, ease: "power2.out" }, "<")
    .to(defenderBar, { width: Math.max(0, defenderHpAfter) + "%", duration: 0.45, ease: "power2.out" }, "<0.05");

  return tl;
}
```

- [x] **Step 3: Verify build**

Run: `npm run build`
Expected: compile + TypeScript pass.

- [x] **Step 4: Manual browser check**

Run `npm run dev -- -p 3001` and fight end-to-end. Confirm: light hits show crouch → dash → impact freeze + flash + shockwave → defender slides back; heavy hits (damage ≥ 20) launch the attacker into a leap arc that slams down, defender flies much further, dust puffs at the landing; screen shake and HP bar effects still work; `attack()` chaining (`runRound` → `afterRound`) still fires per round.

- [x] **Step 5: Commit**

```bash
git add components/Arena.tsx
git commit -m "feat: anime-impact attack choreography with leaping heavy blows"
```

---

### Task 4: CSS — heavy mech industrial theme

**Files:**
- Modify: `app/globals.css` (targeted rule replacements, listed below)

**Interfaces:**
- Consumes: existing CSS variables (`--panel`, `--panel2`, `--line`, `--neon`, `--neon2`, `--text`) — unchanged.
- Produces: nothing consumed by code; visual only. Must NOT break classes used by `LoadingScreen.tsx` (`.boot-*`, `.countdown`, `.loading-*` legacy) or the effect classes from Task 1.

- [x] **Step 1: Grime grid on `body`**

Replace the `body { ... }` rule (lines 23–34) with:

```css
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
    repeating-linear-gradient(0deg, rgba(26, 42, 58, 0.35) 0 1px, transparent 1px 56px),
    repeating-linear-gradient(90deg, rgba(26, 42, 58, 0.35) 0 1px, transparent 1px 56px),
    radial-gradient(ellipse at 50% 0%, #0a1a2e 0%, var(--bg) 60%);
}
```

- [x] **Step 2: Angular riveted picker card**

Replace the `.picker-card { ... }` rule (lines 167–177) with:

```css
.picker-card {
  width: 260px;
  background:
    radial-gradient(circle at 10px 10px, rgba(255, 255, 255, 0.16) 2px, transparent 2.6px),
    radial-gradient(circle at calc(100% - 10px) 10px, rgba(255, 255, 255, 0.16) 2px, transparent 2.6px),
    radial-gradient(circle at 10px calc(100% - 10px), rgba(255, 255, 255, 0.16) 2px, transparent 2.6px),
    radial-gradient(circle at calc(100% - 10px) calc(100% - 10px), rgba(255, 255, 255, 0.16) 2px, transparent 2.6px),
    repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.04) 0 2px, transparent 2px 44px),
    linear-gradient(160deg, var(--panel2), var(--panel));
  border: 1px solid var(--line);
  clip-path: polygon(0 12px, 12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px));
  padding: 20px;
  position: relative;
  overflow: hidden;
}
```

- [x] **Step 3: Hexagonal ENTER ARENA button**

Replace the `.enter-btn { ... }` and `.enter-btn:hover { ... }` rules (lines 272–289) with:

```css
.enter-btn {
  margin-top: 40px;
  font-family: var(--font-bebas), sans-serif;
  letter-spacing: 3px;
  font-size: 20px;
  background: linear-gradient(180deg, var(--text), #c3d0d4);
  color: #0b1416;
  border: none;
  padding: 16px 48px;
  clip-path: polygon(14px 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0 50%);
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.enter-btn:hover {
  background: #fff;
}
```

- [x] **Step 4: Angular boot panel**

Replace the `.boot-panel { ... }` rule (lines 350–360) with:

```css
.boot-panel {
  width: 100%;
  max-width: 560px;
  background: linear-gradient(160deg, var(--panel2), var(--panel));
  border: 1px solid var(--line);
  clip-path: polygon(0 12px, 12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px));
  padding: 20px 24px;
  position: relative;
}
```

- [x] **Step 5: Angular arena frame + arena**

Replace the `.arena-frame { ... }` rule (lines 445–452) with:

```css
.arena-frame {
  position: relative;
  width: 100%;
  clip-path: polygon(0 12px, 12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px));
  padding: 1px;
  background: linear-gradient(135deg, var(--frame-a, rgba(0, 240, 255, 0.6)), rgba(34, 48, 52, 0) 35%, rgba(34, 48, 52, 0) 65%, var(--frame-b, rgba(255, 46, 136, 0.6)));
  box-shadow: 0 0 50px rgba(0, 0, 0, 0.2), 0 20px 60px rgba(0, 0, 0, 0.5);
}
```

Replace the `.arena { ... }` rule (lines 508–514) with:

```css
.arena {
  position: relative;
  clip-path: polygon(0 12px, 12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px));
  background: var(--panel);
  padding: 26px 24px 30px;
  overflow: hidden;
}
```

Then move the four `.corner` position rules (`.corner.tl/.tr/.bl/.br`, lines 461–484) so their inset is `14px` instead of `10px` (clear of the notch), keeping the rest of each rule identical.

- [x] **Step 6: Name plates**

Replace the `.name { ... }` rule (lines 550–554) with:

```css
.name {
  font-family: var(--font-bebas), sans-serif;
  font-size: 22px;
  letter-spacing: 1px;
  display: inline-block;
  background: linear-gradient(90deg, var(--panel2), transparent);
  padding: 2px 10px 2px 16px;
  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 100%, 0 100%);
}
```

Add this right after it:

```css
.fighter-hud.right .name {
  background: linear-gradient(270deg, var(--panel2), transparent);
  padding: 2px 16px 2px 10px;
  clip-path: polygon(10px 0, 100% 0, 100% 100%, 0 100%);
}
```

- [x] **Step 7: Hazard-striped HP bar**

Replace the `.bar-track { ... }` rule (lines 570–578) with:

```css
.bar-track {
  height: 16px;
  background: #0f1a1d;
  border: 1px solid var(--line);
  overflow: hidden;
  margin-top: 6px;
  position: relative;
  box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.5);
}
.bar-track::before,
.bar-track::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: 6px;
  background: repeating-linear-gradient(135deg, rgba(255, 46, 136, 0.75) 0 4px, transparent 4px 8px);
  z-index: 1;
}
.bar-track::before {
  left: 0;
}
.bar-track::after {
  right: 0;
}
```

- [x] **Step 8: Angular HUD tag and VS badge**

Replace the `.hud-tag { ... }` rule (lines 485–496) with:

```css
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
  background: var(--panel2);
  border: 1px solid var(--line);
  padding: 4px 18px 4px 12px;
  clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 100%, 0 100%);
}
```

Replace the `.vs-badge { ... }` rule (lines 587–602) with:

```css
.vs-badge {
  width: 52px;
  height: 52px;
  clip-path: polygon(25% 0, 75% 0, 100% 25%, 100% 75%, 75% 100%, 25% 100%, 0 75%, 0 25%);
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
```

Replace the `.vs-ring { ... }` rule (lines 603–609) with:

```css
.vs-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px dashed rgba(0, 240, 255, 0.3);
  animation: ring-spin 12s linear infinite;
}
```

- [x] **Step 9: Verify build**

Run: `npm run build`
Expected: compile + TypeScript pass.

- [x] **Step 10: Manual browser check**

Run `npm run dev -- -p 3001`. Confirm all three screens still function: select (angular cards, hex button, rivets), loading (boot panel angular, countdown still centered), battle (angular frame/arena, name plates, hazard bar edges, octagon VS badge, fighters/recoil from Task 3). Nothing clipped out of existence; the `.boot-*`/`.countdown`/`.loading-*` classes still work.

- [x] **Step 11: Commit**

```bash
git add app/globals.css
git commit -m "feat: heavy mech industrial theme"
```

---

## Self-Review

**Spec coverage:**
- Section 1 (six distinct silhouettes) → Task 2. Each variant key gets a full body differing in torso width, shoulder bulk, arm/weapon, head. `.core` at `cy=55` preserved.
- Section 2 (4-beat anime choreography, leaping heavy blows) → Task 3. Windup, launch (leap for heavy), impact frame (hit-stop + flash + shockwave + debris + squash), recoil (knockback + arm kick-back). New helpers → Task 1.
- Section 3 (industrial theme: riveted panels, warning stripes, angular HUD, grime grid) → Task 4.
- Untouched: `data/fighters.ts`, `FightApp.tsx`, `LoadingScreen.tsx`, `lib/*`, select pods/HUD pick up robots automatically (Task 2) — matches "files touched" list in spec.

**Placeholder scan:** all code steps contain complete code; no TBD/TODO.

**Type consistency:** `spawnSpeedLines(container, dir)` and `spawnLandingDust(container, xPct)` defined in Task 1, consumed identically in Task 3. `Robot` props and `attack()` signature unchanged across tasks. CSS class names (`speed-line`, `landing-dust`) match between Task 1's CSS and helper code.
