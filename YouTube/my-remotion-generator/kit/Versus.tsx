import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {fade} from "./motion";
import {Tone, toneColor} from "./tokens";

const Side: React.FC<{text: string; tone: Tone; grow: number; size: number}> = ({text, tone, grow, size}) => (
  <div style={{flex: grow, color: toneColor(tone), fontSize: size, fontWeight: 650, lineHeight: 1.05}}>
    {text}
  </div>
);

export const Versus: React.FC<{
  left: string;
  right: string;
  leftTone?: Tone;
  rightTone?: Tone;
}> = ({left, right, leftTone = "rouge", rightTone = "vert"}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const stacked = height > width;
  const shift = interpolate(frame, [0, 0.8 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const size = Math.round(width * (stacked ? 0.07 : 0.046));
  return (
    <div
      style={{
        opacity: fade(frame, fps),
        display: "flex",
        flexDirection: stacked ? "column" : "row",
        alignItems: "stretch",
        gap: stacked ? 36 : 48,
        width: "100%",
      }}
    >
      <Side text={left} tone={leftTone} grow={1.15 - shift * 0.25} size={size} />
      <Side text={right} tone={rightTone} grow={0.85 + shift * 0.35} size={size} />
    </div>
  );
};
