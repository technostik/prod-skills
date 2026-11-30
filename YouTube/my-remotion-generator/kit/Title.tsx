import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {enter} from "./motion";
import {color} from "./tokens";

export const Title: React.FC<{title: string; kicker?: string; subtitle?: string}> = ({
  title,
  kicker,
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const motion = enter(frame, fps);
  return (
    <div style={{...motion, display: "flex", flexDirection: "column", gap: 18}}>
      {kicker ? (
        <div style={{color: color.bleu, fontSize: Math.round(width * 0.018), letterSpacing: "0.14em", textTransform: "uppercase"}}>
          {kicker}
        </div>
      ) : null}
      <div style={{fontSize: Math.round(width * 0.048), fontWeight: 650, lineHeight: 1.05, maxWidth: "16ch"}}>
        {title}
      </div>
      {subtitle ? (
        <div style={{color: color.gris, fontSize: Math.round(width * 0.022), maxWidth: "28ch"}}>{subtitle}</div>
      ) : null}
    </div>
  );
};
