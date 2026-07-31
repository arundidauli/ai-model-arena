<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md

## What this is
A Next.js 16 (App Router, TypeScript, Turbopack) rebuild of the "Model Arena" fight animation. No test framework, no linter configured.

- `app/page.tsx` — server entry; renders `FightApp` inside letterbox + `.app` wrapper
- `app/layout.tsx` — fonts via `next/font/google`, metadata
- `app/globals.css` — all styles (ported from the original demo's single-file CSS)
- `components/FightApp.tsx` — client root; owns screen state (select → loading → battle), rematch/new-fighters flow
- `components/SelectScreen.tsx`, `LoadingScreen.tsx`, `Arena.tsx` — the three screens
- `components/Robot.tsx` — fighter SVG as JSX (was string-concat `robotSVG()`); `Effects.tsx` — particles/clash/ghost/embers helpers
- `data/fighters.ts` — `MODELS` + `RAMPS`; `lib/battle.ts` — `dimColor`, `randomDamage`; `lib/audio.ts` — Web Audio sounds

## Commands
- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build + type check (use this to verify)
- No test/lint commands exist.

## Gotchas
- The "battle" is fake: `runRound()` in `components/Arena.tsx` picks a random attacker and random damage 10–28, then animates. Model names are decorative.
- To add a fighter, update both `MODELS` and `RAMPS` in `data/fighters.ts`. Colors are referenced by ramp key.
- All animation is GSAP (npm package, not CDN) driving refs, not React state. `Arena.tsx` animates DOM via `gsap` timelines; only screen state, winner, and HP flow through React. Don't convert GSAP tweens to React state.
- Web Audio sounds (`lib/audio.ts`) require a user gesture; browsers block audio until the first click on ENTER ARENA.
- All interactive components need `"use client"` (GSAP + Web Audio are client-only). Server components can only pass serializable props.
- `Arena.tsx` uses `key` remounts (`round` counter in `FightApp`) to reset a fight cleanly — a rematch is a fresh mount, not a reset call.
- Verification: `npm run build` for type check, then `npm run dev` and run a fight end-to-end in the browser.
