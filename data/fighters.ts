export type ColorRamp = {
  base: string;
  light: string;
  dim: string;
  dark: string;
  pale: string;
};

export const RAMPS: Record<string, ColorRamp> = {
  teal: { base: "#1D9E75", light: "#5DCAA5", dim: "#0F6E56", dark: "#04342C", pale: "#E1F5EE" },
  coral: { base: "#D85A30", light: "#F0997B", dim: "#993C1D", dark: "#4A1B0C", pale: "#FAECE7" },
  blue: { base: "#378ADD", light: "#85B7EB", dim: "#185FA5", dark: "#042C53", pale: "#E6F1FB" },
  purple: { base: "#7F77DD", light: "#AFA9EC", dim: "#534AB7", dark: "#26215C", pale: "#EEEDFE" },
  amber: { base: "#BA7517", light: "#EF9F27", dim: "#854F0B", dark: "#412402", pale: "#FAEEDA" },
  pink: { base: "#D4537E", light: "#ED93B1", dim: "#993556", dark: "#4B1528", pale: "#FBEAF0" },
};

export type CharacterVariant = "hero" | "samurai" | "archer" | "mage" | "brawler" | "kunoichi";

export type CharacterStats = { pwr: number; arm: number; spd: number };

export type Model = {
  id: string;
  name: string;
  title: string;
  ramp: string;
  variant: CharacterVariant;
  stats: CharacterStats;
};

export const MODELS: Model[] = [
  { id: "sonnet5", name: "SONNET 5", title: "TEAL RIVAL", ramp: "teal", variant: "hero", stats: { pwr: 82, arm: 74, spd: 90 } },
  { id: "codex54", name: "CODEX 5.4", title: "CRIMSON BLADE", ramp: "coral", variant: "samurai", stats: { pwr: 95, arm: 60, spd: 70 } },
  { id: "gemini3", name: "GEMINI 3 PRO", title: "AZURE SENTINEL", ramp: "blue", variant: "archer", stats: { pwr: 70, arm: 95, spd: 65 } },
  { id: "grok5", name: "GROK 5", title: "VIOLET ORACLE", ramp: "purple", variant: "mage", stats: { pwr: 90, arm: 70, spd: 55 } },
  { id: "gpt51", name: "GPT-5.1", title: "GOLDEN FIST", ramp: "amber", variant: "brawler", stats: { pwr: 78, arm: 78, spd: 78 } },
  { id: "llama4", name: "LLAMA 4", title: "PINK SHADOW", ramp: "pink", variant: "kunoichi", stats: { pwr: 85, arm: 88, spd: 60 } },
];

export type Fighter = { name: string; title: string; colors: ColorRamp; variant: CharacterVariant; stats: CharacterStats };

export function fighterFrom(model: Model): Fighter {
  return { name: model.name, title: model.title, colors: RAMPS[model.ramp], variant: model.variant, stats: model.stats };
}
