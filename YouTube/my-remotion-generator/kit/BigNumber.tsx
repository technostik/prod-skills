import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {fade} from "./motion";
import {color, Tone, toneColor} from "./tokens";

const parsed = (value: string): {prefix: string; target: number; suffix: string; grouped: boolean} | null => {
  const match = value.trim().match(/^(\D*?)(-?\d[\d\s.,]*?)(\D*)$/);
  if (!match) {
    return null;
  }
  const target = Number(match[2].replace(/\s/g, "").replace(",", "."));
  if (!Number.isFinite(target)) {
    return null;
  }
  return {prefix: match[1], target, suffix: match[3], grouped: /\s/.test(match[2])};
};

export const BigNumber: React.FC<{value: string; label?: string; tone?: Tone}> = ({
  value,
  label,
  tone = "or",
}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const parts = parsed(value);
  const progress = interpolate(frame, [0, 0.7 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shown = parts
    ? `${parts.prefix}${
        parts.grouped
          ? Math.round(parts.target * progress).toLocaleString("fr-FR")
          : String(Math.round(parts.target * progress))
      }${parts.suffix}`
    : value;
  return (
    <div style={{opacity: fade(frame, fps, 0.2), display: "flex", flexDirection: "column", gap: 12}}>
      <div
        style={{
          color: toneColor(tone),
          fontSize: Math.round(width * 0.12),
          fontWeight: 680,
          lineHeight: 0.9,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {shown}
      </div>
      {label ? <div style={{color: color.gris, fontSize: Math.round(width * 0.028)}}>{label}</div> : null}
    </div>
  );
};
