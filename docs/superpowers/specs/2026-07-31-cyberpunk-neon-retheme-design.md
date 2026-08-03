# Model Arena — Cyberpunk Neon Re-theme

Date: 2026-07-31

> **STATUS (2026-08-03): IMPLEMENTED.** Later superseded in part by the anime-fighters rewrite (roster cards instead of the holo dropdown, `Character.tsx` instead of `Robot.tsx`, turn-based battle).

## Goal

Re-theme the existing Next.js "Model Arena" fight demo into a cyberpunk-neon sci-fi experience: robotic, animated, and "amazing". No behavior changes to the fight itself — same fake battle, same timings, same audio, same React/GSAP split.

## Decisions (from brainstorming)

- **Scope**: full re-theme of all three screens (select / loading / battle) + a new animated loading sequence.
- **Aesthetic**: Cyberpunk neon (cyan/magenta holo, glass panels, neon grids, HUD overlays).
- **Fighters**: keep the 6 AI models, refit `Robot.tsx` with neon glows + idle animations, and give each model a **distinct mech silhouette** (head shape, visor, shoulder/limb shapes) so each fighter reads as a different character.
- **No new dependencies**: all animation stays on the already-installed GSAP. Pure CSS for ambient effects.

## Theming (app/globals.css)

- New palette tokens:
  - `--bg: #04060B` (near-black blue), `--panel: #0A1018`, `--panel2: #0E1624`
  - `--neon: #00F0FF` (cyan), `--neon2: #FF2E88` (magenta), `--line: #1A2A3A`
  - Existing `RAMPS` in `data/fighters.ts` stay as the per-fighter accent colors.
- Ambient background: animated starfield + scrolling cyber grid floor under everything; slow-moving scanline bands; vignette.
- Glass panels: `backdrop-filter: blur(8px)`, 1px neon borders with soft `box-shadow` glow, clipped corner brackets.
- Keep fonts: Bebas Neue (display) + Orbitron (HUD) + Inter (body) — already genre-fit.

## Select screen (components/SelectScreen.tsx + CSS)

- Title: glitch effect (clip-path slices + RGB split) on `MODEL ARENA`, animated every few seconds.
- Picker cards become "deployment pods": neon corner brackets, hover scan sweep, animated rotating dashed ring behind the swatch, model stat line (fake power/armor readout).
- `select` styled as holo dropdown (custom chevron, neon focus ring).
- ENTER ARENA button: cyan→magenta gradient border, pulsing glow, hover "charge" sweep. Click triggers the loading flow (unchanged).

## Loading screen (components/LoadingScreen.tsx + CSS)

Replace bars + countdown with a GSAP "system boot" sequence:

1. Terminal window panel with lines typing out one by one (GSAP text reveal), e.g.:
   `> BOOTING FIGHTER A...`, `> LINKING NEURAL NET...`, `> CALIBRATING WEAPON SYSTEMS...`, `> LOADING FIGHTER B...`, `> SYNC COMPLETE`.
   Each line types then the next appears; ends with the two fighter names + their colors highlighted.
2. Circular progress ring around a spinner that fills to 100%.
3. Big glitchy `3 · 2 · 1 · FIGHT!` with chromatic-aberration flicker.
4. Calls existing `onDone()` — `FightApp` flow unchanged.

## Battle arena (components/Arena.tsx, Robot.tsx + CSS)

- Frame/HUD recolored to neon; corner scan brackets + blinking status LEDs; per-fighter fake data readouts (PWR / ARM / SPD) under names.
- HP bars: neon gradient fills with outer glow; add a brief red flash + shake on damage (GSAP, additive to existing bar tween).
- `Robot.tsx`: add neon core glow (`filter: drop-shadow` or duplicate core circle), glowing visor, and a **per-model variant**:
  - each `Model` gets a `variant` key (e.g. `"visor" | "horn" | "wings" | "cannon" | "blade" | "crown"`) in `data/fighters.ts`;
  - `Robot.tsx` switches on variant to render different head/visor/arm shapes, keeping the same overall viewBox/size and the `.core` class (Arena still queries `.core` for the pulse + dim tweens — do not break that).
- Idle: add slow head-bob and arm pivot on top of existing bob (still GSAP refs in `Arena.tsx`).

## Explicitly out of scope

- No real battle logic, no HP/state changes, no new routes, no new dependencies, no audio changes.
- `FightApp.tsx` stays as-is except pass-through of any new per-fighter data.

## Verification

- `npm run build` (type check) then `npm run dev`; run a full fight end-to-end in the browser: select → boot → battle → K.O. → rematch → new fighters.

## Files touched

- `data/fighters.ts` — add `variant` to each `Model`
- `components/Robot.tsx` — neon glow + variant silhouette switch
- `components/SelectScreen.tsx` — pod styling hooks (may be CSS-only)
- `components/LoadingScreen.tsx` — boot sequence rewrite
- `components/Arena.tsx` — neon refit + idle additions + damage flash
- `app/globals.css` — theme overhaul
- `app/layout.tsx` — unchanged (metadata only if needed)
