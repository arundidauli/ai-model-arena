"use client";

import { useState } from "react";
import { fighterFrom, MODELS, type Fighter } from "@/data/fighters";
import SelectScreen from "@/components/SelectScreen";
import LoadingScreen from "@/components/LoadingScreen";
import Arena from "@/components/Arena";

type Screen = "select" | "loading" | "battle";

export default function FightApp() {
  const [screen, setScreen] = useState<Screen>("select");
  const [fight, setFight] = useState<{ a: Fighter; b: Fighter } | null>(null);
  const [round, setRound] = useState(0);

  function enter(aId: string, bId: string) {
    setFight({ a: fighterFrom(MODELS.find((m) => m.id === aId)!), b: fighterFrom(MODELS.find((m) => m.id === bId)!) });
    setRound((r) => r + 1);
    setScreen("loading");
  }

  function rematch() {
    setRound((r) => r + 1);
    setScreen("loading");
  }

  return (
    <>
      {screen === "select" && <SelectScreen onEnter={enter} />}
      {screen === "loading" && fight && <LoadingScreen key={"load" + round} a={fight.a} b={fight.b} onDone={() => setScreen("battle")} />}
      {screen === "battle" && fight && <Arena key={"arena" + round} a={fight.a} b={fight.b} onRematch={rematch} onNewFighters={() => setScreen("select")} />}
    </>
  );
}
