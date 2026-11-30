export const color = {
  fond: "#000000",
  bleu: "#5B9CF6",
  vert: "#6FDC8C",
  or: "#F0B429",
  rouge: "#E5484D",
  blanc: "#F4F6F9",
  gris: "#9AA4B2",
} as const;

export type Tone = "bleu" | "vert" | "or" | "rouge" | "blanc";

export const toneColor = (tone: Tone = "blanc"): string => color[tone];

export const fontFamily = '"Inter", "Helvetica Neue", Arial, sans-serif';
