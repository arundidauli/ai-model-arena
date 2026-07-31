"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { playBeep } from "@/lib/audio";
import type { Fighter } from "@/data/fighters";

export default function LoadingScreen({ a, b, onDone }: { a: Fighter; b: Fighter; onDone: () => void }) {
  const fillARef = useRef<HTMLDivElement>(null);
  const fillBRef = useRef<HTMLDivElement>(null);
  const pctARef = useRef<HTMLDivElement>(null);
  const pctBRef = useRef<HTMLDivElement>(null);
  const countdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obj = { a: 0, b: 0 };
    gsap.to(obj, {
      a: 100,
      b: 100,
      duration: 1.3,
      ease: "power1.inOut",
      onUpdate: () => {
        if (fillARef.current) fillARef.current.style.width = obj.a + "%";
        if (fillBRef.current) fillBRef.current.style.width = obj.b + "%";
        if (pctARef.current) pctARef.current.textContent = Math.round(obj.a) + "%";
        if (pctBRef.current) pctBRef.current.textContent = Math.round(obj.b) + "%";
      },
      onComplete: () => {
        const seq = ["3", "2", "1", "FIGHT!"];
        let i = 0;
        const step = () => {
          if (!countdownRef.current) return;
          if (i >= seq.length) {
            onDone();
            return;
          }
          countdownRef.current.textContent = seq[i];
          playBeep(i === seq.length - 1 ? 500 : 300);
          gsap.fromTo(countdownRef.current, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)" });
          gsap.to(countdownRef.current, { opacity: 0, duration: 0.25, delay: 0.45 });
          i++;
          setTimeout(step, 650);
        };
        step();
      },
    });
  }, [onDone]);

  return (
    <div className="screen active">
      <p className="loading-title">SYNCHRONIZING FIGHTERS</p>
      <div className="load-rows">
        <div className="load-row">
          <div className="load-name">{a.name}</div>
          <div className="load-track">
            <div className="load-fill" ref={fillARef} style={{ background: a.colors.light }}></div>
          </div>
          <div className="load-pct" ref={pctARef}>
            0%
          </div>
        </div>
        <div className="load-row">
          <div className="load-name">{b.name}</div>
          <div className="load-track">
            <div className="load-fill" ref={fillBRef} style={{ background: b.colors.light }}></div>
          </div>
          <div className="load-pct" ref={pctBRef}>
            0%
          </div>
        </div>
      </div>
      <div className="countdown" ref={countdownRef}></div>
    </div>
  );
}
