export type ThemeId = "leopard" | "midnight" | "rose" | "noir" | "ocean" | "sunset";

export type Theme = {
  id: ThemeId;
  emoji: string;
  label: string;
  swatch: string;
};

export const THEMES: Theme[] = [
  { id: "leopard",  emoji: "🐆", label: "Leopard",  swatch: "#e7a830" },
  { id: "midnight", emoji: "🌙", label: "Midnight", swatch: "#6d28d9" },
  { id: "rose",     emoji: "🌹", label: "Rosé",     swatch: "#db2777" },
  { id: "noir",     emoji: "🎞", label: "Noir",     swatch: "#3a3a3a" },
  { id: "ocean",    emoji: "🌊", label: "Ocean",    swatch: "#0097a7" },
  { id: "sunset",   emoji: "🌅", label: "Sunset",   swatch: "#f97316" },
];

export const DEFAULT_THEME: ThemeId = "leopard";
