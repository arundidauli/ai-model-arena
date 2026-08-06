"use client";

import { useState, useEffect, useRef } from "react";
import { MODELS, RAMPS, type Model } from "@/data/fighters";
import Character from "@/components/Character";
import gsap from "gsap";
import { playBeep } from "@/lib/audio";
import ShareButtons from "@/components/ShareButtons";

const SPEC_DATA: Record<string, { role: string; desc: string }> = {
  sonnet5: {
    role: "AGILE INFILTRATOR",
    desc: "Optimized for high-speed neural paths. Utilizes deep learning matrices to slip past armor and execute rapid-fire strikes."
  },
  codex54: {
    role: "CRIMSON VANGUARD",
    desc: "Engineered for pure algorithmic damage. Deploys heavy-weight vector attacks designed to shatter fortified shielding."
  },
  gemini3: {
    role: "FORTIFIED SENTINEL",
    desc: "Outfitted with dense context shielding. Diverts computing resources to construct impenetrable armor barriers."
  },
  grok5: {
    role: "CHAOTIC ORACLE",
    desc: "High-entropy processor core. Harnesses experimental quantum weights to strike with volatile, devastating power."
  },
  gpt51: {
    role: "BALANCED DISRUPTOR",
    desc: "Balanced multi-modal architecture. Master of adaptive feedback loops, delivering solid and consistent offensive options."
  },
  llama4: {
    role: "PINK SHADOW",
    desc: "A highly agile open-weights fighter. Specializes in blending high kinetic speed with quick armor recovery parameters."
  }
};

export default function SelectScreen({ onEnter }: { onEnter: (aId: string, bId: string) => void }) {
  const [aId, setAId] = useState(MODELS[0].id);
  const [bId, setBId] = useState(MODELS[1].id);

  const aPreviewRef = useRef<HTMLDivElement>(null);
  const bPreviewRef = useRef<HTMLDivElement>(null);

  const modelA = MODELS.find((m) => m.id === aId)!;
  const modelB = MODELS.find((m) => m.id === bId)!;

  // Sound and visual effects on selection change
  useEffect(() => {
    playBeep(320);
    if (aPreviewRef.current) {
      const charEl = aPreviewRef.current.querySelector(".hero-character-wrapper");
      const tl = gsap.timeline();
      tl.fromTo(charEl, 
        { scale: 0.8, filter: "brightness(2) contrast(1.5)" }, 
        { scale: 1, filter: "brightness(1) contrast(1)", duration: 0.4, ease: "back.out(2)" }
      );
      // Rapid jitter
      tl.fromTo(aPreviewRef.current, 
        { x: -6, skewX: 5 }, 
        { x: 0, skewX: 0, duration: 0.08, repeat: 3, yoyo: true, ease: "none" },
        "<"
      );
    }
  }, [aId]);

  useEffect(() => {
    playBeep(360);
    if (bPreviewRef.current) {
      const charEl = bPreviewRef.current.querySelector(".hero-character-wrapper");
      const tl = gsap.timeline();
      tl.fromTo(charEl, 
        { scale: 0.8, filter: "brightness(2) contrast(1.5)" }, 
        { scale: 1, filter: "brightness(1) contrast(1)", duration: 0.4, ease: "back.out(2)" }
      );
      // Rapid jitter
      tl.fromTo(bPreviewRef.current, 
        { x: 6, skewX: -5 }, 
        { x: 0, skewX: 0, duration: 0.08, repeat: 3, yoyo: true, ease: "none" },
        "<"
      );
    }
  }, [bId]);

  function selectModel(player: "a" | "b", targetId: string) {
    if (player === "a") {
      if (targetId === bId) {
        // Swap slots
        setBId(aId);
        setAId(targetId);
      } else {
        setAId(targetId);
      }
    } else {
      if (targetId === aId) {
        // Swap slots
        setAId(bId);
        setBId(targetId);
      } else {
        setBId(targetId);
      }
    }
  }

  function cycleModel(player: "a" | "b", direction: number) {
    const currentId = player === "a" ? aId : bId;
    const currentIndex = MODELS.findIndex((m) => m.id === currentId);
    let nextIndex = (currentIndex + direction + MODELS.length) % MODELS.length;
    selectModel(player, MODELS[nextIndex].id);
  }

  return (
    <div className="screen active select-screen-root">
      <h1 className="brand">
        <span className="glitch" data-text="AI MODEL ARENA">
          AI MODEL ARENA
        </span>
      </h1>
      <p className="tagline">CONFIGURE YOUR FIGHTERS // COMPARE HARDWARE SPECS</p>

      <div className="selection-layout">
        {/* PLAYER A - LEFT SHOWCASE */}
        <div className="hero-panel player-a" style={{ ["--swatch" as string]: RAMPS[modelA.ramp].light }}>
          <div className="panel-header">PLAYER A // INTEGRATION UNIT</div>
          
          <div className="hero-preview-container" ref={aPreviewRef}>
            <div className="hero-ring-bg outer"></div>
            <div className="hero-ring-bg inner"></div>
            <div className="hero-scan-beam"></div>
            
            <button className="arrow-btn left" onClick={() => cycleModel("a", -1)}>{"<"}</button>
            
            <div className="hero-character-wrapper">
              <Character c={RAMPS[modelA.ramp]} variant={modelA.variant} look="right" />
            </div>
            
            <button className="arrow-btn right" onClick={() => cycleModel("a", 1)}>{">"}</button>
          </div>

          <div className="hero-spec-readout">
            <div className="hero-name-plate">
              <h2 className="hero-name">{modelA.name}</h2>
              <div className="hero-title">{modelA.title}</div>
            </div>
            <div className="hero-role-badge">[{SPEC_DATA[modelA.id].role}]</div>
            <p className="hero-desc">{SPEC_DATA[modelA.id].desc}</p>
          </div>

          <div className="hero-stats-panel">
            <div className="hero-stat-row">
              <div className="stat-label">PWR <b>{modelA.stats.pwr}</b></div>
              <div className="hero-stat-bar-track">
                <div className="hero-stat-bar-fill" style={{ width: `${modelA.stats.pwr}%` }}></div>
              </div>
            </div>
            <div className="hero-stat-row">
              <div className="stat-label">ARM <b>{modelA.stats.arm}</b></div>
              <div className="hero-stat-bar-track">
                <div className="hero-stat-bar-fill" style={{ width: `${modelA.stats.arm}%` }}></div>
              </div>
            </div>
            <div className="hero-stat-row">
              <div className="stat-label">SPD <b>{modelA.stats.spd}</b></div>
              <div className="hero-stat-bar-track">
                <div className="hero-stat-bar-fill" style={{ width: `${modelA.stats.spd}%` }}></div>
              </div>
            </div>
          </div>

          <div className="mini-roster-label">QUICK SWITCH</div>
          <div className="mini-roster">
            {MODELS.map((m) => {
              const isSelected = m.id === aId;
              const isOtherSelected = m.id === bId;
              return (
                <button
                  key={m.id}
                  className={`mini-card${isSelected ? " selected" : ""}${isOtherSelected ? " other-selected" : ""}`}
                  onClick={() => selectModel("a", m.id)}
                  style={{ ["--swatch" as string]: RAMPS[m.ramp].light }}
                  title={`${m.name} (${m.title})`}
                >
                  <div className="mini-avatar-wrap">
                    <Character c={RAMPS[m.ramp]} variant={m.variant} isMini />
                  </div>
                  {isOtherSelected && <div className="mini-indicator">B</div>}
                  {isSelected && <div className="mini-indicator">A</div>}
                </button>
              );
            })}
          </div>
        </div>

        {/* VS SEPARATOR */}
        <div className="selection-vs">
          <div className="vs-line-vertical"></div>
          <div className="vs-center-badge">
            <div className="vs-ring"></div>
            <span>VS</span>
          </div>
          <div className="vs-line-vertical"></div>
        </div>

        {/* PLAYER B - RIGHT SHOWCASE */}
        <div className="hero-panel player-b" style={{ ["--swatch" as string]: RAMPS[modelB.ramp].light }}>
          <div className="panel-header text-right">PLAYER B // INTEGRATION UNIT</div>

          <div className="hero-preview-container" ref={bPreviewRef}>
            <div className="hero-ring-bg outer"></div>
            <div className="hero-ring-bg inner"></div>
            <div className="hero-scan-beam"></div>

            <button className="arrow-btn left" onClick={() => cycleModel("b", -1)}>{"<"}</button>

            <div className="hero-character-wrapper">
              <Character c={RAMPS[modelB.ramp]} variant={modelB.variant} look="right" />
            </div>

            <button className="arrow-btn right" onClick={() => cycleModel("b", 1)}>{">"}</button>
          </div>

          <div className="hero-spec-readout text-right">
            <div className="hero-name-plate">
              <h2 className="hero-name">{modelB.name}</h2>
              <div className="hero-title">{modelB.title}</div>
            </div>
            <div className="hero-role-badge">[{SPEC_DATA[modelB.id].role}]</div>
            <p className="hero-desc">{SPEC_DATA[modelB.id].desc}</p>
          </div>

          <div className="hero-stats-panel">
            <div className="hero-stat-row">
              <div className="stat-label text-right">PWR <b>{modelB.stats.pwr}</b></div>
              <div className="hero-stat-bar-track">
                <div className="hero-stat-bar-fill" style={{ width: `${modelB.stats.pwr}%` }}></div>
              </div>
            </div>
            <div className="hero-stat-row">
              <div className="stat-label text-right">ARM <b>{modelB.stats.arm}</b></div>
              <div className="hero-stat-bar-track">
                <div className="hero-stat-bar-fill" style={{ width: `${modelB.stats.arm}%` }}></div>
              </div>
            </div>
            <div className="hero-stat-row">
              <div className="stat-label text-right">SPD <b>{modelB.stats.spd}</b></div>
              <div className="hero-stat-bar-track">
                <div className="hero-stat-bar-fill" style={{ width: `${modelB.stats.spd}%` }}></div>
              </div>
            </div>
          </div>

          <div className="mini-roster-label text-right">QUICK SWITCH</div>
          <div className="mini-roster justify-end">
            {MODELS.map((m) => {
              const isSelected = m.id === bId;
              const isOtherSelected = m.id === aId;
              return (
                <button
                  key={m.id}
                  className={`mini-card${isSelected ? " selected" : ""}${isOtherSelected ? " other-selected" : ""}`}
                  onClick={() => selectModel("b", m.id)}
                  style={{ ["--swatch" as string]: RAMPS[m.ramp].light }}
                  title={`${m.name} (${m.title})`}
                >
                  <div className="mini-avatar-wrap">
                    <Character c={RAMPS[m.ramp]} variant={m.variant} isMini />
                  </div>
                  {isOtherSelected && <div className="mini-indicator">A</div>}
                  {isSelected && <div className="mini-indicator">B</div>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <button className="enter-btn select-enter-btn" onClick={() => onEnter(aId, bId)}>
        <span className="btn-charge"></span>
        ENTER ARENA
      </button>

      <ShareButtons message="AI fighters are clashing in the Model Arena — pick your side and battle to the K.O." />
    </div>
  );
}
