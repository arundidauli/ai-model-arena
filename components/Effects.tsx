"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function spawnParticles(
  container: HTMLElement,
  xPct: number,
  yPct: number,
  color: string,
  count: number,
  spread: number,
  gravity: number
) {
  for (let i = 0; i < count; i++) {
    const s = document.createElement("div");
    s.className = "spark";
    s.style.left = xPct + "%";
    s.style.top = yPct + "%";
    s.style.background = Math.random() > 0.5 ? color : "#ffffff";
    container.appendChild(s);
    const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * spread;
    const dist = 20 + Math.random() * 60;
    gsap.set(s, { opacity: 1, scale: 0.4 + Math.random() * 1.1 });
    gsap.to(s, {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * -1 + gravity,
      opacity: 0,
      duration: 0.4 + Math.random() * 0.4,
      ease: "power2.out",
      onComplete: () => s.remove(),
    });
  }
}

export function spawnClash(container: HTMLElement, colorA: string, colorB: string) {
  spawnParticles(container, 50, 45, colorA, 10, 3.0, 10);
  spawnParticles(container, 50, 45, colorB, 10, 3.0, 10);
  const ring = document.createElement("div");
  ring.className = "shockwave";
  ring.style.left = "50%";
  ring.style.top = "45%";
  ring.style.transform = "translate(-50%,-50%)";
  container.appendChild(ring);
  gsap.set(ring, { opacity: 0.9, scale: 0.3 });
  gsap.to(ring, { scale: 4, opacity: 0, duration: 0.4, ease: "power2.out", onComplete: () => ring.remove() });
}

export function spawnGhost(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const ghost = el.cloneNode(true) as HTMLElement;
  ghost.style.position = "fixed";
  ghost.style.left = rect.left + "px";
  ghost.style.top = rect.top + "px";
  ghost.style.width = rect.width + "px";
  ghost.style.height = rect.height + "px";
  ghost.style.margin = "0";
  ghost.style.opacity = "0.3";
  ghost.style.filter = "saturate(1.6) blur(0.5px)";
  ghost.style.pointerEvents = "none";
  ghost.style.zIndex = "5";
  document.body.appendChild(ghost);
  gsap.to(ghost, { opacity: 0, duration: 0.25, ease: "power1.out", onComplete: () => ghost.remove() });
}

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

export function hitStop(d: number) {
  return gsap.timeline().to({}, { duration: d });
}

export function Embers({ colorA, colorB }: { colorA: string; colorB: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    const colors = [colorA, colorB];
    for (let i = 0; i < 24; i++) {
      const e = document.createElement("div");
      e.className = "ember";
      const drift = (Math.random() - 0.5) * 60;
      e.style.left = Math.random() * 100 + "%";
      e.style.background = colors[i % 2];
      e.style.boxShadow = "0 0 4px " + colors[i % 2];
      e.style.setProperty("--drift", drift + "px");
      e.style.animationDuration = 6 + Math.random() * 6 + "s";
      e.style.animationDelay = Math.random() * 8 + "s";
      el.appendChild(e);
    }
    return () => {
      el.innerHTML = "";
    };
  }, [colorA, colorB]);
  return <div className="embers" ref={ref} />;
}
