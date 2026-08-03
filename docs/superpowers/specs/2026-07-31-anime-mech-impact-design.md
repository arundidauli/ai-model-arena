# Anime Mech Impact — Design Spec

**Date:** 2026-07-31
**Branch:** cyberpunk-neon-retheme
**Status:** Approved (design section review)

> **STATUS (2026-08-03): IMPLEMENTED, then SUPERSEDED.** The mech silhouettes were later replaced by `Character.tsx` (6 anime archetypes), and the battle became turn-based with player-chosen moves. See the plan status note for details.

## Problem

Three complaints after the cyberpunk-neon retheme:

1. **Too "Jarvis"** — the look is clean, glassy, high-tech UI, not a robot. Needs heavy, industrial mech character.
2. **Same character every time** — every fighter is the same body with a different head + color. Fighters need distinct anime-style silhouettes that read as different characters.
3. **The fight doesn't feel like a fight** — blows are a slide-forward bump; there is no power, knockback, or motion. Fights need punch — windup, launch, impact frames, and the defender actually getting hit back. Some blows should be jumping/leaping attacks.

## Solution (Approach A — chosen)

Three coordinated changes: distinct fighter silhouettes, choreographed anime-impact fight animation, and an industrial mech theme. Everything stays in the existing SVG + GSAP architecture — no new dependencies, no external assets, no battle-logic changes.

---

## 1. Fighters — 6 distinct silhouettes

`components/Robot.tsx` is rewritten so the existing `RobotVariant` keys each render a **full unique robot body** (torso, shoulders, arms/weapons, head), not just a head on a shared torso. The `variant` field already on `Fighter`/`Model` needs **no data changes** — each key maps to a new full design.

| Key | Codename | Silhouette |
|-----|----------|------------|
| `visor` | VANGUARD | Slim duelist: sharp angular torso, tapered arms, single glowing visor, speed-fins |
| `horn` | TITAN | Broad tank: huge pauldrons, thick arms, twin horns, heavy plating |
| `wings` | AERIAL | Wing pods on shoulders, lean frame, lance arm |
| `cannon` | DEMOLISHER | Wide blocky gunner: cannon arm, heavy base, bulky shoulders |
| `blade` | BLADE | Asymmetric agile build: curved blade arm, angular tattered feel |
| `crown` | OVERLORD | Tall imposing commander: crown crest, broad cape-like shoulders, regal |

Design rules (all variants):

- **Same viewBox** `-90 -100 180 250`; body must stay within bounds.
- **`.core` circle is REQUIRED and unchanged** (`className="core"`, centered ~(0,55)) — Arena.tsx queries it for HP-dim via `dimColor`. Core position stays at `cy=55`.
- Built as **panels + rivets + armor lines**: overlapping polygon plates, small rivet circles, seam lines via thin `stroke`/`fill=dark` strips. This delivers the industrial feel from the SVG itself.
- Every silhouette differs in **torso width, shoulder bulk, arm/weapon shape, and head** so two fighters side-by-side read as different characters at a glance.
- Reflections in Arena render the same component, so new designs propagate automatically to select pods, fighters, and reflections with zero extra wiring.

## 2. Fight choreography — anime impact

`components/Arena.tsx` `attack()` and `components/Effects.tsx` get new helpers. Every hit becomes a 4-beat sequence:

1. **Windup** — attacker crouches (scaleX up / scaleY down), weapon arm pulls back (rotation).
2. **Launch** — attacker dashes toward defender. **Light hits** stay grounded; **heavy hits (`dmg >= 20`) leap**: attacker animates up into an arc (`y` negative, `rotation` pitched) then slams down onto the defender.
3. **Impact frame** — brief hit-stop freeze (~90ms, longer for heavy), radial flash, expanding shockwave ring, debris burst at the point of contact. The defender is stretched (scaleX wide / scaleY squashed) at the instant of impact for a "squash" read.
4. **Recoil** — defender flies back with harder knockback + rotation (falls back), attacker's arm kicks back in recoil, then both recover.

New Effects helpers (in `Effects.tsx`):
- `spawnSpeedLines(container, dir)` — motion-trail streaks behind the attacker during launch (light + heavy).
- `spawnLandingDust(container, xPct)` — small dust puff where a leaping attacker lands.
- Reuse existing `spawnParticles`, `spawnClash`, `hitStop`, `spawnGhost`, `Embers`.

Behavior parameters unchanged: random attacker, `randomDamage()` 10–28, same HP math, same `runRound`/`afterRound` flow, same screen state, same audio calls (`playWhoosh`, `playPunch`, `playKO`). `attack()` signature unchanged.

## 3. Theme — heavy mech industrial

`app/globals.css`:

- **Replace glassy panels with riveted metal**: rivet dots, seam lines, overlapping panel shading via layered gradients and `::before`/`::after`. Panel corners get chunky angular (chevron/notch) shapes via `clip-path` instead of rounded glass.
- **Warning stripes**: magenta/black diagonal stripe accents on bar edges, pod edges, HUD corners (`repeating-linear-gradient`).
- **HUD chunkier**: angular clip-path corners on name plates/readouts, striped bar edges, heavier borders.
- **Darkness + grime**: darker background, heavier grid, subtle noise texture overlay, stronger scanlines. Keep the cyan/magenta neon palette and Bebas/Orbitron/Inter fonts.
- Fighters' SVG panels use the existing `ColorRamp` (base/light/dim/dark/pale) — no palette change.

## Explicitly out of scope / unchanged

- No new npm dependencies. No external images/art assets.
- Battle logic, damage ranges, screen flow (select → loading → battle), rematch/new-fighters flow, audio — all unchanged.
- `data/fighters.ts` shape unchanged; only the meaning of existing `variant` values changes (in Robot.tsx).
- Loading screen boot sequence and its countdown — unchanged.
- `.core` class and its Arena usage — unchanged.
- No test framework; verification = `npm run build` + browser end-to-end fight.

## Files touched

- `components/Robot.tsx` — 6 full silhouette designs (rewrite).
- `components/Effects.tsx` — add `spawnSpeedLines`, `spawnLandingDust` (keep existing helpers).
- `components/Arena.tsx` — rework `attack()` into the 4-beat choreography; use new helpers.
- `app/globals.css` — industrial mech theme (replace glassy treatment).

Select pods / reflections / HUD pick up the new robots and HUD styling automatically.

## Verification

1. `npm run build` passes (type check).
2. Browser: select two fighters → ENTER ARENA → boot → countdown → fight. Confirm: distinct silhouettes visible; light hits show windup → dash → impact → knockback; heavy hits leap and slam; defender visibly flies back; industrial look reads as mech, not glass.
