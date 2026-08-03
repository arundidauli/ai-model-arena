<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md

## What this is
A Next.js 16 (App Router, TypeScript, Turbopack) rebuild of the "Model Arena" fight animation with a cyberpunk-neon theme. No test framework, no linter configured.

- `app/page.tsx` — server entry; renders `FightApp` inside letterbox + `.app` wrapper
- `app/layout.tsx` — fonts via `next/font/google`, metadata
- `app/globals.css` — all styles (cyberpunk-neon theme: palette, scanlines, glitch, boot panel, HUD)
- `components/FightApp.tsx` — client root; owns screen state (select → loading → battle), rematch/new-fighters flow
- `components/SelectScreen.tsx` — character roster picker (glitch title, click-to-pick cards for Player A/B, stat lines)
- `components/LoadingScreen.tsx` — GSAP "system boot" sequence (terminal lines, progress ring, countdown)
- `components/Arena.tsx` — turn-based battle arena; `attack()` GSAP timeline, HP bars, command buttons (LIGHT/HEAVY/SPECIAL), winner panel
- `components/Character.tsx` — fighter SVG with 6 anime variants (hero, samurai, archer, mage, brawler, kunoichi)
- `components/Effects.tsx` — particles/clash/ghost/embers helpers + `hitStop`
- `data/fighters.ts` — `MODELS` (id, name, title, ramp, variant, stats) + `RAMPS`; `lib/battle.ts` — `dimColor`; `lib/audio.ts` — Web Audio sounds via shared `tone()` helper

## Commands
- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build + type check (use this to verify)
- No test/lint commands exist.

## Gotchas
- The battle is turn-based: `playerAttack()` in `components/Arena.tsx` rolls damage for the player-chosen move (LIGHT 8–14, HEAVY 16–26, SPECIAL 22–37 with 25% miss), animates it, then hands the turn to the other fighter until one HP bar hits 0. Model names and stats are decorative.
- To add a fighter, update both `MODELS` (includes `variant` and `stats`) and `RAMPS` in `data/fighters.ts`. Colors are referenced by ramp key.
- `Character.tsx` MUST keep a `<circle className="core">` — `Arena.tsx` queries `.core` via `querySelector` for the HP-dim and pulse tweens.
- All animation is GSAP (npm package, not CDN) driving refs, not React state. `Arena.tsx` animates DOM via `gsap` timelines; only screen state, winner, and HP flow through React. Don't convert GSAP tweens to React state.
- Web Audio sounds (`lib/audio.ts`) require a user gesture; browsers block audio until the first click on ENTER ARENA.
- All interactive components need `"use client"` (GSAP + Web Audio are client-only). Server components can only pass serializable props.
- `Arena.tsx` uses `key` remounts (`round` counter in `FightApp`) to reset a fight cleanly — a rematch is a fresh mount, not a reset call.
- Verification: `npm run build` for type check, then `npm run dev` and run a fight end-to-end in the browser.
