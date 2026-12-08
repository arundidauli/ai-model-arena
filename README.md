# Model Arena — Model Fighters
[Live Demo](https://arundidauli.github.io/ai-model-arena/)
A Next.js 16 (App Router, TypeScript, Turbopack) rebuild of a "Model Arena" fight animation. Pick two AI models — each rendered as an anime fighter — and duel in a neon-glitch arena.

## Features [Live Demo](https://arundidauli.github.io/ai-model-arena/)

- **Cyberpunk-neon theme** — cyan/magenta palette, CRT scanlines, glitch title, angular holo panels, neon HUD.
- **6 anime fighters** — each AI model is a distinct anime archetype (`hero`, `samurai`, `archer`, `mage`, `brawler`, `kunoichi`) with its own color ramp and fake stats (PWR/ARM/SPD).
- **Character roster select screen** — click a fighter card (avatar, name, title, stats) to assign Player A / Player B. No dropdowns.
- **GSAP boot loading screen** — dojo-flavored terminal lines type out, a progress ring fills, then a 3·2·1·FIGHT countdown.
- **Turn-based combat** — you pick each move. On your turn choose **LIGHT** (8–14), **HEAVY** (16–26), or **SPECIAL** (22–37, 25% chance to miss) for the active fighter; GSAP drives windup, hits, knockback, particles, screen shake, and HP damage.
- **Web Audio sound effects** — whoosh, punch, beep, and K.O. tones via the Web Audio API.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), pick two fighters from the roster, and click **ENTER ARENA**.

```bash
npm run build   # production build + TypeScript check
npm start       # serve the production build
```

## Project Structure

```
app/                    Next.js app (page, layout, globals.css theme)
components/
  FightApp.tsx          screen state: select → loading → battle
  SelectScreen.tsx      character roster picker + glitch title
  LoadingScreen.tsx     GSAP system boot sequence
  Arena.tsx             the battle arena + turn-based attack timelines
  Character.tsx         fighter SVG (6 anime variants)
  Effects.tsx           particles / clash / ghost / embers helpers
data/fighters.ts        MODELS + RAMPS (colors, variant, stats)
lib/
  battle.ts             dimColor
  audio.ts              Web Audio sounds (tone helper)
```

## Tech Notes

- All animation is GSAP (npm package, not CDN) driving DOM refs, not React state. Only turn, winner, and HP flow through React.
- The battle is turn-based: `playerAttack()` in `Arena.tsx` rolls damage for the chosen move, animates it, then hands the turn to the other fighter until one HP bar hits 0.
- `Character.tsx` MUST keep a `<circle className="core">` — `Arena.tsx` queries `.core` via `querySelector` for the HP-dim and pulse tweens.
- Web Audio requires a user gesture — sound starts after clicking **ENTER ARENA**.

---
**Author & Keywords:** Arun Kumar (`aruninf`) · `arunandroid` · `androidarun` · `arun android` · `arundidauli` · `android arun` · `arun kumar`
