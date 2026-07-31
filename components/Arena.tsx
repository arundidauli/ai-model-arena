"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Robot from "@/components/Robot";
import { Embers, hitStop, spawnClash, spawnGhost, spawnParticles } from "@/components/Effects";
import { dimColor, randomDamage } from "@/lib/battle";
import { playKO, playPunch, playWhoosh } from "@/lib/audio";
import type { Fighter } from "@/data/fighters";

type Side = "left" | "right";

export default function Arena({ a, b, onRematch, onNewFighters }: { a: Fighter; b: Fighter; onRematch: () => void; onNewFighters: () => void }) {
  const [winner, setWinner] = useState<Fighter | null>(null);
  const [running, setRunning] = useState(true);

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

  const hpLeft = useRef(100);
  const hpRight = useRef(100);
  const coreLeft = useRef<SVGCircleElement | null>(null);
  const coreRight = useRef<SVGCircleElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    damage: number,
    defenderHpAfter: number,
    defenderColor: string,
    otherColor: string
  ) {
    const tl = gsap.timeline();
    const dir = defenderSide === "right" ? 1 : -1;
    const heavy = damage >= 20;
    const knockback = 20 + damage * 1.4;
    const shakeAmt = 4 + damage * 0.5;

    tl.to(attackerEl, { scaleY: 0.9, scaleX: 1.05, y: 6, duration: 0.12, ease: "power1.out" })
      .to(attackerEl, { x: -18 * dir, rotation: -6 * dir, duration: 0.1, ease: "power1.out" }, "<0.02")
      .call(() => {
        playWhoosh();
        spawnGhost(attackerEl);
      })
      .to(attackerEl, { x: 44 * dir, rotation: 8 * dir, scaleY: 1, y: 0, duration: 0.1, ease: "power4.in" })
      .call(() => {
        spawnGhost(attackerEl);
        spawnClash(particles.current!, defenderColor, otherColor);
      })
      .add(hitStop(heavy ? 0.12 : 0.08))
      .call(() => {
        playPunch(damage);
        spawnParticles(particles.current!, defenderSide === "right" ? 74 : 26, 42, defenderColor, heavy ? 22 : 14, 2.2, 20);
        spawnParticles(particles.current!, defenderSide === "right" ? 78 : 22, 92, "#9a8b7a", 6, 1.2, 0);
      })
      .to(flash.current, { opacity: heavy ? 0.7 : 0.45, duration: 0.03 }, "<")
      .to(flash.current, { opacity: 0, duration: heavy ? 0.35 : 0.22 }, ">")
      .to(arenaFrame.current, { x: () => (Math.random() - 0.5) * shakeAmt, rotation: () => (Math.random() - 0.5) * (shakeAmt * 0.15), duration: 0.045, repeat: 6, yoyo: true, ease: "none" }, "<")
      .set(arenaFrame.current, { x: 0, rotation: 0 })
      .to(defenderEl, { scaleX: 1.22, scaleY: 0.78, rotation: 4 * dir, duration: 0.07 }, "<")
      .to(defenderEl, { x: knockback * dir, duration: 0.15, ease: "power2.out" }, "<")
      .to(defenderEl, { scaleX: 1, scaleY: 1, rotation: 0, duration: 0.4, ease: "elastic.out(1,0.45)" })
      .to(defenderEl, { x: 0, duration: 0.45, ease: "power3.out" }, "<")
      .to(defenderCore, { attr: { fill: dimColor(defenderColor, defenderHpAfter) }, duration: 0.4 }, "<")
      .to(attackerEl, { x: 0, rotation: 0, duration: 0.3, ease: "power2.out" }, "<")
      .to(defenderBar, { width: Math.max(0, defenderHpAfter) + "%", duration: 0.45, ease: "power2.out" }, "<0.05");

    return tl;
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

    let cancelled = false;

    function runRound() {
      if (cancelled || !running) return;
      const attackerIsLeft = Math.random() > 0.5;
      const dmg = randomDamage();

      if (attackerIsLeft) {
        hpRight.current = Math.max(0, hpRight.current - dmg);
        log.current!.textContent = a.name + " lands a hit — " + b.name + " takes " + dmg + " damage.";
        attack(leftEl, rightEl, rightCore, barRight.current!, "right", dmg, hpRight.current, colorB, colorA).eventCallback("onComplete", afterRound);
      } else {
        hpLeft.current = Math.max(0, hpLeft.current - dmg);
        log.current!.textContent = b.name + " lands a hit — " + a.name + " takes " + dmg + " damage.";
        attack(rightEl, leftEl, leftCore, barLeft.current!, "left", dmg, hpLeft.current, colorA, colorB).eventCallback("onComplete", afterRound);
      }
    }

    function afterRound() {
      if (hpLeft.current <= 0 || hpRight.current <= 0) {
        const w = hpLeft.current <= 0 ? b : a;
        playKO();
        showCenterText("K.O.", "#fff");
        timer.current = setTimeout(() => {
          setWinner(w);
          setRunning(false);
          log.current!.textContent = "Fight over.";
        }, 700);
      } else {
        timer.current = setTimeout(runRound, 500);
      }
    }

    timer.current = setTimeout(runRound, 250);

    return () => {
      cancelled = true;
      if (timer.current) clearTimeout(timer.current);
      gsap.killTweensOf([leftEl, rightEl, leftCore, rightCore, flash.current, arenaFrame.current, stage.current, centerText.current, barLeft.current, barRight.current]);
      gsap.killTweensOf(".spark,.shockwave");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (winner) {
      winnerPanel.current!.classList.add("show");
      gsap.fromTo(winnerPanel.current, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    }
  }, [winner]);

  const frameVars = { ["--frame-a" as string]: colorA, ["--frame-b" as string]: colorB };

  return (
    <div className="screen active">
      <div className="arena-frame" ref={arenaFrame} style={frameVars}>
        <div className="corner tl" style={{ ["--c-a" as string]: colorA, borderColor: colorA }}></div>
        <div className="corner tr" style={{ ["--c-b" as string]: colorB, borderColor: colorB }}></div>
        <div className="corner bl" style={{ ["--c-a" as string]: colorA, borderColor: colorA }}></div>
        <div className="corner br" style={{ ["--c-b" as string]: colorB, borderColor: colorB }}></div>
        <div className="hud-tag">LIVE EXHIBITION</div>

        <div className="arena">
          <div className="scanline"></div>
          <div className="hud">
            <div className="fighter-hud">
              <div className="name" style={{ color: colorA, textShadow: "0 0 10px " + colorA }}>
                {a.name}
              </div>
              <div className="bar-track">
                <div className="bar-fill" ref={barLeft} style={{ background: "linear-gradient(90deg," + a.colors.dim + "," + a.colors.light + ")" }}></div>
              </div>
            </div>
            <div className="vs-badge">
              <div className="vs-ring"></div>VS
            </div>
            <div className="fighter-hud right">
              <div className="name" style={{ color: colorB, textShadow: "0 0 10px " + colorB }}>
                {b.name}
              </div>
              <div className="bar-track">
                <div className="bar-fill" ref={barRight} style={{ background: "linear-gradient(90deg," + b.colors.dim + "," + b.colors.light + ")" }}></div>
              </div>
            </div>
          </div>

          <div className="stage" ref={stage}>
            <div className="ring-glow"></div>
            <div className="spotlight left"></div>
            <div className="spotlight right"></div>
            <div className="ring-floor"></div>
            <Embers colorA={colorA} colorB={colorB} />
            <div className="floor"></div>
            <div className="reflection left">
              <Robot c={a.colors} />
            </div>
            <div className="reflection right">
              <Robot c={b.colors} />
            </div>
            <div className="fighter left" ref={fighterLeftEl}>
              <Robot c={a.colors} />
            </div>
            <div className="fighter right" ref={fighterRightEl}>
              <Robot c={b.colors} />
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
            </div>
          </div>
        </div>
      </div>
      <div className="log" ref={log}></div>
    </div>
  );
}
