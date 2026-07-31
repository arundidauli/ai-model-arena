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

export type Model = { id: string; name: string; ramp: string };

export const MODELS: Model[] = [
  { id: "sonnet5", name: "SONNET 5", ramp: "teal" },
  { id: "codex54", name: "CODEX 5.4", ramp: "coral" },
  { id: "gemini3", name: "GEMINI 3 PRO", ramp: "blue" },
  { id: "grok5", name: "GROK 5", ramp: "purple" },
  { id: "gpt51", name: "GPT-5.1", ramp: "amber" },
  { id: "llama4", name: "LLAMA 4", ramp: "pink" },
];

export type Fighter = { name: string; colors: ColorRamp };

export function fighterFrom(model: Model): Fighter {
  return { name: model.name, colors: RAMPS[model.ramp] };
}
