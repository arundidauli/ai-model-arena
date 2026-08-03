"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { playBeep } from "@/lib/audio";
import type { Fighter } from "@/data/fighters";

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function typeInto(el: HTMLElement, text: string, speed = 26) {
  return new Promise<void>((resolve) => {
    let i = 0;
    const iv = setInterval(() => {
      i++;
      el.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(iv);
        resolve();
      }
    }, speed);
  });
}

export default function LoadingScreen({ a, b, onDone }: { a: Fighter; b: Fighter; onDone: () => void }) {
  const termRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let cancelledOnDone = false;

    const countdown = () => {
      const el = document.createElement("div");
      el.className = "countdown";
      document.body.appendChild(el);
      const seq = ["3", "2", "1", "FIGHT!"];
      let i = 0;
      const step = () => {
        if (cancelled) {
          el.remove();
          return;
        }
        if (i >= seq.length) {
          el.remove();
          if (!cancelledOnDone) {
            cancelledOnDone = true;
            onDone();
          }
          return;
        }
        el.textContent = seq[i];
        playBeep(i === seq.length - 1 ? 500 : 300);
        gsap.fromTo(el, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2)" });
        gsap.to(el, { opacity: 0, duration: 0.25, delay: 0.45 });
        i++;
        setTimeout(step, 650);
      };
      step();
    };

    const boot = async () => {
      const term = termRef.current!;
      const ring = ringRef.current!;
      const pct = pctRef.current!;
      term.innerHTML = "";

      const lines = [
        "> ENTERING THE DOJO ...",
        "> CHARGING " + a.name + " KI ...",
        "> FOCUSING SPIRIT ...",
        "> CHARGING " + b.name + " KI ...",
        "> READY TO FIGHT.",
      ];

      const progress = { pct: 0 };
      gsap.to(progress, {
        pct: 100,
        duration: 2.8,
        ease: "power1.inOut",
        onUpdate: () => {
          const dash = 326.7 * (1 - progress.pct / 100);
          gsap.set(ring, { attr: { "stroke-dashoffset": dash } });
          pct.textContent = Math.round(progress.pct) + "%";
        },
      });

      for (let li = 0; li < lines.length; li++) {
        if (cancelled) return;
        const row = document.createElement("div");
        row.className = "boot-line";
        term.appendChild(row);
        await typeInto(row, lines[li], li === lines.length - 1 ? 18 : 26);
        await sleep(li === lines.length - 1 ? 350 : 200);
      }

      await sleep(400);
      if (cancelled) return;
      countdown();
    };

    boot();

    return () => {
      cancelled = true;
      gsap.killTweensOf(document.querySelectorAll(".boot-line, .countdown, .boot-ring-fg"));
    };
  }, [onDone, a, b]);

  return (
    <div className="screen active">
      <div className="boot-panel">
        <div className="boot-title">SYSTEM BOOT</div>
        <div ref={termRef}></div>
        <div className="boot-ring-wrap">
          <svg className="boot-ring" viewBox="0 0 130 130">
            <circle className="boot-ring-bg" cx="65" cy="65" r="52"></circle>
            <circle className="boot-ring-fg" ref={ringRef} cx="65" cy="65" r="52"></circle>
          </svg>
          <div className="boot-pct" ref={pctRef}>
            0%
          </div>
        </div>
      </div>
    </div>
  );
}
