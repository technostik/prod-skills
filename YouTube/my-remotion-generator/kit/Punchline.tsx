import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {Tone, toneColor} from "./tokens";

export const Punchline: React.FC<{text: string; tone?: Tone}> = ({text, tone = "blanc"}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const scale = interpolate(frame, [0, 0.4 * fps], [0.94, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, 0.2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        color: toneColor(tone),
        fontSize: Math.round(width * 0.064),
        fontWeight: 680,
        lineHeight: 1.02,
        maxWidth: "14ch",
      }}
    >
      {text}
    </div>
  );
};
