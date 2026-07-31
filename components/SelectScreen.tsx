"use client";

import { useState } from "react";
import { MODELS, RAMPS } from "@/data/fighters";

export default function SelectScreen({ onEnter }: { onEnter: (aId: string, bId: string) => void }) {
  const [aId, setAId] = useState(MODELS[0].id);
  const [bId, setBId] = useState(MODELS[1].id);
  const modelA = MODELS.find((m) => m.id === aId)!;
  const modelB = MODELS.find((m) => m.id === bId)!;
  const colorA = RAMPS[modelA.ramp].light;
  const colorB = RAMPS[modelB.ramp].light;

  return (
    <div className="screen active">
      <h1 className="brand">MODEL ARENA</h1>
      <p className="tagline">CHOOSE YOUR FIGHTERS</p>
      <div className="pickers">
        <div className="picker-card left" style={{ ["--swatch-a" as string]: colorA }}>
          <div className="picker-label">FIGHTER A</div>
          <div className="swatch-row">
            <div className="swatch" style={{ background: colorA, color: colorA }}></div>
          </div>
          <select value={aId} onChange={(e) => setAId(e.target.value)}>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="vs-mid">VS</div>
        <div className="picker-card right" style={{ ["--swatch-b" as string]: colorB }}>
          <div className="picker-label">FIGHTER B</div>
          <div className="swatch-row">
            <div className="swatch" style={{ background: colorB, color: colorB }}></div>
          </div>
          <select value={bId} onChange={(e) => setBId(e.target.value)}>
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <button className="enter-btn" onClick={() => onEnter(aId, bId)}>
        ENTER ARENA
      </button>
    </div>
  );
}
