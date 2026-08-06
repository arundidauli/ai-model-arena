"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Character from "@/components/Character";
import { Embers, hitStop, spawnClash, spawnGhost, spawnLandingDust, spawnParticles, spawnSpeedLines } from "@/components/Effects";
import { dimColor } from "@/lib/battle";
import { playKO, playPunch, playWhoosh } from "@/lib/audio";
import ShareButtons from "@/components/ShareButtons";
import type { Fighter } from "@/data/fighters";

type Side = "left" | "right";
type AttackType = "light" | "heavy" | "special";

const ATTACKS: Record<AttackType, { label: string; sub: string; min: number; max: number; miss?: number }> = {
  light: { label: "LIGHT", sub: "8-14 · QUICK", min: 8, max: 14 },
  heavy: { label: "HEAVY", sub: "16-26 · SLOW", min: 16, max: 26 },
  special: { label: "SPECIAL", sub: "22-37 · 25% MISS", min: 22, max: 37, miss: 0.25 },
};

function rollDamage(type: AttackType): { dmg: number; missed: boolean } {
  const spec = ATTACKS[type];
  if (spec.miss && Math.random() < spec.miss) return { dmg: 0, missed: true };
  return { dmg: spec.min + Math.floor(Math.random() * (spec.max - spec.min + 1)), missed: false };
}

export default function Arena({ a, b, onRematch, onNewFighters }: { a: Fighter; b: Fighter; onRematch: () => void; onNewFighters: () => void }) {
  const [winner, setWinner] = useState<Fighter | null>(null);
  const [turn, setTurn] = useState<Side>("left");
  const [phase, setPhase] = useState<"idle" | "animating" | "over">("idle");

  const barLeft = useRef<HTMLDivElement>(null);
  const barRight = useRef<HTMLDivElement>(null);
  const fighterLeftEl = useRef<HTMLDivElement>(null);
  const fighterRightEl = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const centerText = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const arenaFrame = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const winnerPanel = useRef<HTMLDivElement>(null);
  const particles = useRef<HTMLDivElement>(null);
  const command = useRef<HTMLDivElement>(null);

  const hpLeft = useRef(100);
  const hpRight = useRef(100);
  const coreLeft = useRef<SVGCircleElement | null>(null);
  const coreRight = useRef<SVGCircleElement | null>(null);
  const busy = useRef(false);

  const colorA = a.colors.light;
  const colorB = b.colors.light;

  function showCenterText(text: string, color?: string) {
    const el = centerText.current!;
    el.textContent = text;
    el.style.color = color || "#fff";
    gsap.fromTo(el, { opacity: 0, scale: 0.5, rotation: -4 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.3, ease: "back.out(2.5)" });
    gsap.to(stage.current, { scale: 1.015, duration: 0.12, yoyo: true, repeat: 1 });
    gsap.to(el, { opacity: 0, duration: 0.35, delay: 0.9 });
  }

  function attack(
    attackerEl: HTMLDivElement,
    defenderEl: HTMLDivElement,
    defenderCore: SVGCircleElement,
    defenderBar: HTMLDivElement,
    defenderSide: Side,
    dmg: number,
    defenderHpAfter: number,
    defenderColor: string,
    otherColor: string,
    isSpecial: boolean,
    travelDist: number,
    attackerVariant: string
  ) {
    const tl = gsap.timeline();
    const dir = defenderSide === "right" ? 1 : -1;
    const heavy = dmg >= 20 || isSpecial;
    const knockback = (heavy ? 60 : 26) + dmg * 1.6;
    const shakeAmt = 5 + dmg * 0.55;

    const startPct = defenderSide === "right" ? 18 : 82;
    const endPct = defenderSide === "right" ? 82 : 18;

    // Retrieve 3D robot references from DOM container
    const attackerRobot = (attackerEl.querySelector(".three-character-container") as any)?.robot;
    const defenderRobot = (defenderEl.querySelector(".three-character-container") as any)?.robot;

    // Classify attacks
    const isMelee = attackerVariant === "hero" || attackerVariant === "samurai" || (attackerVariant === "brawler" && !isSpecial);
    const isGun = attackerVariant === "archer" || attackerVariant === "kunoichi";
    const isMage = attackerVariant === "mage";
    const isBeam = attackerVariant === "brawler" && isSpecial;

    // --- 1. WINDUP ---
    if (isMelee) {
      tl.to(attackerEl, { scaleY: 0.86, scaleX: 1.06, y: 8, rotation: -6 * dir, duration: 0.16, ease: "power2.out" })
        .to(attackerEl, { rotation: -14 * dir, scaleY: 0.8, y: 10, filter: "brightness(1.4)", duration: 0.09, ease: "power1.out" })
        .call(() => {
          playWhoosh();
          spawnGhost(attackerEl);
          spawnSpeedLines(particles.current!, dir);
        });

      // Pull arm back in 3D
      if (attackerRobot && attackerRobot.armPivot) {
        tl.to(attackerRobot.armPivot.rotation, { x: Math.PI * 0.45, duration: 0.22, ease: "power1.out" }, "<");
      }
    } else {
      // Ranged/Caster windup in place
      tl.to(attackerEl, { scaleY: 0.92, scaleX: 0.96, y: 4, duration: 0.15, ease: "power1.out" });

      // Raise firing arm in 3D
      if (attackerRobot && attackerRobot.armPivot) {
        tl.to(attackerRobot.armPivot.rotation, { x: -Math.PI * 0.42, duration: 0.15, ease: "power1.out" }, "<");
      }
    }

    // --- 2. ATTACK EXECUTION & PROJECTILES ---
    if (isMelee) {
      // Melee attack: dash forward to strike
      if (heavy) {
        tl.to(attackerEl, { x: travelDist * dir, y: -48, rotation: -20 * dir, scaleY: 1.1, filter: "brightness(1.6)", duration: 0.18, ease: "power2.in" })
          .to(attackerEl, { y: 6, rotation: 16 * dir, scaleY: 1, duration: 0.1, ease: "power2.in" });
      } else {
        tl.to(attackerEl, { x: travelDist * dir, y: 0, rotation: 12 * dir, scaleY: 1.06, duration: 0.09, ease: "power4.in" });
      }

      // Rotate arm forward or execute a full 360 spin attack
      if (attackerRobot) {
        if (isSpecial && attackerRobot.group) {
          tl.to(attackerRobot.group.rotation, { y: `+=${Math.PI * 2}`, duration: 0.22, ease: "power1.inOut" }, "<");
        } else if (attackerRobot.armPivot) {
          tl.to(attackerRobot.armPivot.rotation, { x: -Math.PI * 0.6, duration: 0.08, ease: "power2.in" }, "<");
        }
      }

      // Spawn slash effects on impact
      tl.call(() => {
        const slash = document.createElement("div");
        slash.className = `melee-slash slash-${attackerVariant === "hero" ? "teal" : "coral"}`;
        slash.style.left = (defenderSide === "right" ? 72 : 12) + "%";
        particles.current!.appendChild(slash);
        gsap.fromTo(slash, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1.3, duration: 0.08, yoyo: true, repeat: 1, onComplete: () => slash.remove() });

        spawnGhost(attackerEl);
        spawnClash(particles.current!, defenderColor, otherColor);
        if (heavy) spawnLandingDust(particles.current!, defenderSide === "right" ? 78 : 22);
      })
        .add(hitStop(heavy ? 0.16 : 0.11))
        .call(() => {
          playPunch(dmg);
          spawnParticles(particles.current!, defenderSide === "right" ? 74 : 26, 42, defenderColor, heavy ? 22 : 14, 2.2, 20);
          spawnParticles(particles.current!, defenderSide === "right" ? 78 : 22, 92, "#9a8b7a", 6, 1.2, 0);
          gsap.fromTo(defenderEl, { filter: "brightness(2.8) saturate(1.6)" }, { filter: "brightness(1) saturate(1)", duration: 0.24, overwrite: "auto" });
          gsap.fromTo(defenderBar, { x: -6 }, { x: 0, duration: 0.18, ease: "power2.out", onComplete: () => gsap.set(defenderBar, { x: 0 }) });
          gsap.fromTo(defenderBar, { opacity: 1 }, { opacity: 0.4, duration: 0.06, yoyo: true, repeat: 2, onComplete: () => gsap.set(defenderBar, { opacity: 1 }) });

          // Animate defender's arm reacting to hit
          if (defenderRobot && defenderRobot.armPivot) {
            gsap.fromTo(defenderRobot.armPivot.rotation, { x: Math.PI * 0.45 }, { x: 0, duration: 0.45, ease: "elastic.out(1,0.5)" });
          }
        })
        .to(flash.current, { opacity: heavy ? 0.75 : 0.5, duration: 0.03 }, "<")
        .to(flash.current, { opacity: 0, duration: heavy ? 0.4 : 0.26 }, ">")
        .to(arenaFrame.current, { x: () => (Math.random() - 0.5) * shakeAmt * (heavy ? 1.6 : 1), rotation: () => (Math.random() - 0.5) * (shakeAmt * 0.22), duration: 0.04, repeat: heavy ? 10 : 7, yoyo: true, ease: "none" }, "<")
        .set(arenaFrame.current, { x: 0, rotation: 0 })
        // Recoil
        .to(defenderEl, { scaleX: 1.35, scaleY: 0.68, rotation: 6 * dir, duration: 0.04, ease: "power2.in" }, "<")
        .to(defenderEl, { x: (knockback + travelDist) * dir, rotation: 12 * dir, filter: "blur(3px)", duration: 0.1, ease: "power4.in" }, ">-0.02")
        .to(defenderEl, { filter: "blur(0px)", duration: 0.16, ease: "none" }, ">-0.06")
        .to(defenderEl, { scaleX: 1, scaleY: 1, rotation: 0, duration: 0.4, ease: "elastic.out(1,0.4)" })
        .to(defenderEl, { x: 0, duration: 0.5, ease: "power3.out" }, "<")
        .to(defenderCore, { attr: { fill: dimColor(defenderColor, defenderHpAfter) }, duration: 0.4 }, "<")
        .to(attackerEl, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, filter: "brightness(1)", duration: 0.32, ease: "power2.out" }, "<");

      // Reset arm in recovery
      if (attackerRobot && attackerRobot.armPivot) {
        tl.to(attackerRobot.armPivot.rotation, { x: 0, duration: 0.28 }, "<");
      }
      tl.to(defenderBar, { width: Math.max(0, defenderHpAfter) + "%", duration: 0.45, ease: "power2.out" }, "<0.05");

    } else if (isGun) {
      // Ranged cyber guns: summon weapon and fire
      let gun: HTMLDivElement;

      tl.call(() => {
        gun = document.createElement("div");
        gun.className = `gun-overlay left-side`;
        gun.style.setProperty("--swatch", otherColor);
        gun.innerHTML = attackerVariant === "archer"
          ? `<svg viewBox="0 0 60 20" style="width: 100%; height: 100%;"><path d="M5,12 L15,12 L20,6 L50,6 L52,10 L58,10 L58,14 L50,14 L48,16 L20,16 Z" fill="none" stroke="${otherColor}" stroke-width="2.5" style="filter: drop-shadow(0 0 5px ${otherColor})"/><rect x="25" y="10" width="12" height="4" fill="${otherColor}"/><div class="muzzle-flash"></div></svg>`
          : `<svg viewBox="0 0 40 20" style="width: 100%; height: 100%;"><path d="M5,15 L15,15 L15,8 L35,8 L35,12 L20,12 L18,17 L5,17 Z" fill="none" stroke="${otherColor}" stroke-width="2.5" style="filter: drop-shadow(0 0 5px ${otherColor})"/><div class="muzzle-flash"></div></svg>`;
        attackerEl.appendChild(gun);
        gsap.fromTo(gun, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 0.9, duration: 0.1 });
      });

      // Fire 3 quick shots
      for (let s = 0; s < 3; s++) {
        tl.call(() => {
          playWhoosh();

          // Arm recoil kick in 3D
          if (attackerRobot && attackerRobot.armPivot) {
            gsap.fromTo(attackerRobot.armPivot.rotation, { x: -Math.PI * 0.52 }, { x: -Math.PI * 0.42, duration: 0.12 });
          }

          // Muzzle flash on gun tip
          const mFlash = gun.querySelector(".muzzle-flash") as HTMLElement;
          if (mFlash) {
            gsap.fromTo(mFlash, { scale: 0.2, opacity: 1 }, { scale: 1.5, opacity: 0, duration: 0.07 });
          }

          // Spawn laser/bullet projectile
          const proj = document.createElement("div");
          proj.className = `projectile ${attackerVariant === "archer" ? "proj-laser" : "proj-bullet"}`;
          proj.style.left = (defenderSide === "right" ? 22 : 78) + "%";
          proj.style.top = "42%";
          particles.current!.appendChild(proj);

          // Animate projectile flight
          gsap.to(proj, {
            left: (defenderSide === "right" ? 78 : 22) + "%",
            duration: 0.14,
            ease: "none",
            onComplete: () => {
              proj.remove();
              playPunch(dmg / 3);
              spawnParticles(particles.current!, defenderSide === "right" ? 76 : 24, 42, defenderColor, 5, 1.5, 4);
              gsap.fromTo(defenderEl, { x: (s === 2 ? knockback : 8) * dir * 0.4, filter: "brightness(2)" }, { x: 0, filter: "brightness(1)", duration: 0.15 });

              // Impact recoil on defender's arm
              if (defenderRobot && defenderRobot.armPivot) {
                gsap.fromTo(defenderRobot.armPivot.rotation, { x: Math.PI * 0.2 }, { x: 0, duration: 0.24 });
              }
            }
          });
        });
        tl.delay(0.12);
      }

      // Close state
      tl.call(() => {
        if (gun) gsap.to(gun, { opacity: 0, scale: 0.4, duration: 0.12, onComplete: () => gun.remove() });
      })
      .to(defenderBar, { width: Math.max(0, defenderHpAfter) + "%", duration: 0.45, ease: "power2.out" })
      .to(defenderCore, { attr: { fill: dimColor(defenderColor, defenderHpAfter) }, duration: 0.4 }, "<")
      .to(attackerEl, { scaleX: 1, scaleY: 1, y: 0, duration: 0.15 });

      // Reset arm pivot in 3D
      if (attackerRobot && attackerRobot.armPivot) {
        tl.to(attackerRobot.armPivot.rotation, { x: 0, duration: 0.2 }, "<");
      }

    } else if (isMage) {
      // Spellcaster fireball
      tl.call(() => {
        playWhoosh();

        // Expand Mage floating PSI Ring
        if (attackerRobot && (attackerRobot as any).psiRing) {
          gsap.fromTo((attackerRobot as any).psiRing.scale, { x: 1, y: 1, z: 1 }, { x: 2.2, y: 2.2, z: 2.2, duration: 0.22, yoyo: true, repeat: 1 });
        }

        const ball = document.createElement("div");
        ball.className = "projectile proj-energy-ball";
        ball.style.left = (defenderSide === "right" ? 22 : 78) + "%";
        ball.style.top = "42%";
        particles.current!.appendChild(ball);

        // Sine-wave path flight to target
        gsap.to(ball, {
          left: (defenderSide === "right" ? 76 : 24) + "%",
          y: -15,
          duration: 0.42,
          ease: "sine.inOut",
          onComplete: () => {
            ball.remove();
            playPunch(dmg);
            spawnClash(particles.current!, defenderColor, otherColor);
            spawnParticles(particles.current!, defenderSide === "right" ? 76 : 24, 42, defenderColor, 16, 2.5, 8);
            gsap.fromTo(defenderEl, { x: knockback * dir, filter: "brightness(2.2)" }, { x: 0, filter: "brightness(1)", duration: 0.4, ease: "power2.out" });
          }
        });
      })
      .delay(0.42)
      .to(defenderBar, { width: Math.max(0, defenderHpAfter) + "%", duration: 0.45, ease: "power2.out" })
      .to(defenderCore, { attr: { fill: dimColor(defenderColor, defenderHpAfter) }, duration: 0.4 }, "<")
      .to(attackerEl, { scaleX: 1, scaleY: 1, y: 0, duration: 0.15 });

      // Reset arm pivot in 3D
      if (attackerRobot && attackerRobot.armPivot) {
        tl.to(attackerRobot.armPivot.rotation, { x: 0, duration: 0.2 }, "<");
      }

    } else if (isBeam) {
      // Brawler Hyper Beam
      tl.to(attackerEl, { scaleY: 0.8, y: 12, filter: "brightness(1.5)", duration: 0.28 });

      // Raise firing arm in 3D
      if (attackerRobot && attackerRobot.armPivot) {
        tl.to(attackerRobot.armPivot.rotation, { x: -Math.PI * 0.48, duration: 0.24 }, "<");
      }

      tl.call(() => {
        playPunch(50);
        const beam = document.createElement("div");
        beam.className = "hyper-beam";
        particles.current!.appendChild(beam);

        // Animate beam beam expand/fade
        gsap.timeline()
          .fromTo(beam, { opacity: 0, height: 0 }, { opacity: 1, height: 65, duration: 0.1, ease: "bounce.out" })
          .to(beam, { height: 80, duration: 0.35, yoyo: true, repeat: 1 })
          .to(beam, { opacity: 0, height: 0, duration: 0.12, onComplete: () => beam.remove() });

        // Shake screen heavily
        gsap.fromTo(arenaFrame.current, { x: -12 }, { x: 12, duration: 0.05, repeat: 10, yoyo: true, onComplete: () => gsap.set(arenaFrame.current, { x: 0 }) });

        // Flash
        gsap.fromTo(flash.current, { opacity: 0.85 }, { opacity: 0, duration: 0.6 });

        // Impact
        spawnParticles(particles.current!, defenderSide === "right" ? 76 : 24, 44, defenderColor, 26, 3, 4);
        gsap.fromTo(defenderEl, { x: knockback * dir, filter: "brightness(3)" }, { x: 0, filter: "brightness(1)", duration: 0.5, ease: "power3.out" });
      })
      .delay(0.5)
      .to(defenderBar, { width: Math.max(0, defenderHpAfter) + "%", duration: 0.45, ease: "power2.out" })
      .to(defenderCore, { attr: { fill: dimColor(defenderColor, defenderHpAfter) }, duration: 0.4 }, "<")
      .to(attackerEl, { scaleX: 1, scaleY: 1, y: 0, filter: "brightness(1)", duration: 0.2 });

      // Reset arm pivot in 3D
      if (attackerRobot && attackerRobot.armPivot) {
        tl.to(attackerRobot.armPivot.rotation, { x: 0, duration: 0.2 }, "<");
      }
    }

    return tl;
  }

  function taunt(side: Side) {
    const el = side === "left" ? fighterLeftEl.current! : fighterRightEl.current!;
    const f = side === "left" ? 1 : -1;
    gsap.timeline()
      .to(el, { x: 9 * f, rotation: -4 * f, scaleY: 0.92, duration: 0.13, ease: "power2.out" })
      .to(el, { x: 0, rotation: 0, scaleY: 1, duration: 0.22, ease: "elastic.out(1,0.5)" });
  }

  function playerAttack(type: AttackType) {
    if (busy.current || phase !== "idle") return;
    busy.current = true;
    setPhase("animating");

    const attackerSide = turn;
    const defenderSide: Side = attackerSide === "left" ? "right" : "left";
    const attackerEl = attackerSide === "left" ? fighterLeftEl.current! : fighterRightEl.current!;
    const defenderEl = attackerSide === "left" ? fighterRightEl.current! : fighterLeftEl.current!;
    const defenderCore = attackerSide === "left" ? coreRight.current! : coreLeft.current!;
    const defenderBar = attackerSide === "left" ? barRight.current! : barLeft.current!;
    const attackerFighter = attackerSide === "left" ? a : b;
    const defenderFighter = attackerSide === "left" ? b : a;
    const defenderColor = attackerSide === "left" ? colorB : colorA;
    const otherColor = attackerSide === "left" ? colorA : colorB;
    const defenderHpRef = attackerSide === "left" ? hpRight : hpLeft;

    const { dmg, missed } = rollDamage(type);

    if (missed) {
      log.current!.textContent = attackerFighter.name + " charges " + type + " but MISSES — " + defenderFighter.name + " dodges!";
      showCenterText("MISS!", "#ffd166");
      gsap.fromTo(defenderEl, { x: -18 * (attackerSide === "left" ? 1 : -1) }, { x: 0, duration: 0.4, ease: "power2.out" });
      gsap.to(defenderEl, { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1, onComplete: () => gsap.set(defenderEl, { scale: 1 }) });
      gsap.delayedCall(0.6, endTurn);
      return;
    }

    // Dynamic travel distance based on parent width
    const stageEl = stage.current!;
    const parentWidth = stageEl.getBoundingClientRect().width;
    const w = parentWidth || 800;
    // 58% of stage width brings visual models into direct contact
    const travelDist = w * 0.58;

    defenderHpRef.current = Math.max(0, defenderHpRef.current - dmg);
    log.current!.textContent = attackerFighter.name + " lands a " + type.toUpperCase() + " — " + defenderFighter.name + " takes " + dmg + " damage.";
    attack(attackerEl, defenderEl, defenderCore, defenderBar, defenderSide, dmg, defenderHpRef.current, defenderColor, otherColor, type === "special", travelDist, attackerFighter.variant).eventCallback("onComplete", endTurn);
  }

  function endTurn() {
    busy.current = false;
    if (hpLeft.current <= 0 || hpRight.current <= 0) {
      const w = hpLeft.current <= 0 ? b : a;
      setPhase("over");
      playKO();
      showCenterText("K.O.", "#fff");
      setTimeout(() => {
        setWinner(w);
        log.current!.textContent = "Fight over.";
        gsap.fromTo(winnerPanel.current, { opacity: 0 }, { opacity: 1, duration: 0.4 });
        winnerPanel.current!.classList.add("show");
      }, 700);
      return;
    }
    const next = turn === "left" ? "right" : "left";
    setTurn(next);
    taunt(next);
    setPhase("idle");
  }

  useEffect(() => {
    const leftEl = fighterLeftEl.current!;
    const rightEl = fighterRightEl.current!;
    const leftCore = leftEl.querySelector<SVGCircleElement>(".core")!;
    const rightCore = rightEl.querySelector<SVGCircleElement>(".core")!;
    coreLeft.current = leftCore;
    coreRight.current = rightCore;

    gsap.killTweensOf([leftEl, rightEl, leftCore, rightCore]);
    gsap.set([leftEl, rightEl], { x: 0, y: 0, rotation: 0, scale: 1 });
    gsap.to(leftEl, { y: "-=6", duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to(rightEl, { y: "-=6", duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 0.35 });
    gsap.to(leftCore, { scale: 1.12, transformOrigin: "50% 50%", duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to(rightCore, { scale: 1.12, transformOrigin: "50% 50%", duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 0.4 });

    taunt("left");

    return () => {
      gsap.killTweensOf([leftEl, rightEl, leftCore, rightCore, flash.current, arenaFrame.current, stage.current, centerText.current, barLeft.current, barRight.current]);
      gsap.killTweensOf(".spark,.shockwave");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (winner) winnerPanel.current!.classList.add("show");
  }, [winner]);

  const frameVars = { ["--frame-a" as string]: colorA, ["--frame-b" as string]: colorB };
  const activeFighter = turn === "left" ? a : b;
  const activeColor = turn === "left" ? colorA : colorB;

  return (
    <div className="screen active">
      <div className="arena-frame" ref={arenaFrame} style={frameVars}>
        <div className="corner tl" style={{ ["--c-a" as string]: colorA, borderColor: colorA }}></div>
        <div className="corner tr" style={{ ["--c-b" as string]: colorB, borderColor: colorB }}></div>
        <div className="corner bl" style={{ ["--c-a" as string]: colorA, borderColor: colorA }}></div>
        <div className="corner br" style={{ ["--c-b" as string]: colorB, borderColor: colorB }}></div>
        <div className="hud-tag">AI DUEL</div>

        <div className="arena">
          <div className="scanline"></div>
          <div className="hud">
            <div className={"fighter-hud" + (turn === "left" && phase !== "over" ? " active" : "")} style={{ ["--hud-a" as string]: colorA }}>
              <div className="name" style={{ color: colorA, textShadow: "0 0 10px " + colorA }}>
                {a.name}
              </div>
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
              <div className="bar-track">
                <div className="bar-fill" ref={barLeft} style={{ background: "linear-gradient(90deg," + a.colors.dim + "," + a.colors.light + ")" }}></div>
              </div>
            </div>
            <div className="vs-badge">
              <div className="vs-ring"></div>VS
            </div>
            <div className={"fighter-hud right" + (turn === "right" && phase !== "over" ? " active" : "")} style={{ ["--hud-b" as string]: colorB }}>
              <div className="name" style={{ color: colorB, textShadow: "0 0 10px " + colorB }}>
                {b.name}
              </div>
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
              <div className="bar-track">
                <div className="bar-fill" ref={barRight} style={{ background: "linear-gradient(90deg," + b.colors.dim + "," + b.colors.light + ")" }}></div>
              </div>
            </div>
          </div>

          <div className="stage" ref={stage}>
            <div className="arena-bg-grid"></div>
            <div className="stage-fog"></div>
            <div className="ring-floor-glow"></div>
            <div className="ring-glow"></div>
            <div className="spotlight left"></div>
            <div className="spotlight right"></div>
            <div className="ring-floor"></div>
            <Embers colorA={colorA} colorB={colorB} />
            <div className="floor"></div>
            <div className="reflection left">
              <Character c={a.colors} variant={a.variant} look="right" mood="combat" isMini />
            </div>
            <div className="reflection right">
              <Character c={b.colors} variant={b.variant} look="right" mood="combat" isMini />
            </div>
            <div className="fighter left" ref={fighterLeftEl}>
              <Character c={a.colors} variant={a.variant} look="right" mood="combat" />
            </div>
            <div className="fighter right" ref={fighterRightEl}>
              <Character c={b.colors} variant={b.variant} look="right" mood="combat" />
            </div>
            <div className="particles" ref={particles}></div>
            <div className="impact-flash" ref={flash}></div>
            <div className="center-text" ref={centerText}></div>
            <div className="winner-panel" ref={winnerPanel}>
              <div className="center-text" style={{ position: "static", opacity: 1, color: winner?.colors.light }}>
                {winner ? winner.name + " WINS" : ""}
              </div>
              <div className="winner-actions">
                <button className="ghost-btn" onClick={onRematch}>
                  REMATCH
                </button>
                <button className="ghost-btn" onClick={onNewFighters}>
                  NEW FIGHTERS
                </button>
              </div>
              {winner && (
                <ShareButtons
                  message={`${winner.name} just won the Model Arena! Can you beat ${winner.name === a.name ? b.name : a.name}?`}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="command" ref={command}>
        <div className="turn-line">
          <span className="turn-dot" style={{ background: activeColor, boxShadow: "0 0 10px " + activeColor }}></span>
          {phase === "over" ? "FIGHT OVER" : activeFighter.name + "'S TURN — CHOOSE YOUR MOVE"}
        </div>
        <div className="cmd-btns" style={{ ["--cmd" as string]: activeColor }}>
          {(Object.keys(ATTACKS) as AttackType[]).map((k) => (
            <button key={k} className={"cmd-btn" + (phase !== "idle" ? " disabled" : "")} onClick={() => playerAttack(k)} disabled={phase !== "idle"}>
              <span className="cmd-label">{ATTACKS[k].label}</span>
              <span className="cmd-sub">{ATTACKS[k].sub}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="log" ref={log}>
        READY? PICK AN ATTACK TO STRIKE.
      </div>
    </div>
  );
}
