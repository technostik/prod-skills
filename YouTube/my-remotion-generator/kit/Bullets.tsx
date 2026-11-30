import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {fade, rise} from "./motion";
import {color} from "./tokens";

export const Bullets: React.FC<{items: string[]; title?: string}> = ({items, title}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const list = items.slice(0, 5);
  return (
    <div style={{display: "flex", flexDirection: "column", gap: 22}}>
      {title ? (
        <div style={{fontSize: Math.round(width * 0.032), fontWeight: 640}}>{title}</div>
      ) : null}
      {list.map((item, i) => {
        const start = Math.round(i * 0.35 * fps);
        const local = Math.max(0, frame - start);
        return (
          <div
            key={item}
            style={{
              opacity: fade(local, fps, 0.25),
              transform: `translateY(${rise(local, fps, 16)}px)`,
              display: "flex",
              gap: 16,
              alignItems: "baseline",
              fontSize: Math.round(width * 0.028),
            }}
          >
            <span style={{color: color.bleu}}>{String(i + 1).padStart(2, "0")}</span>
            <span>{item}</span>
          </div>
        );
      })}
    </div>
  );
};
