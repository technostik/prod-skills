import React from "react";
import {AbsoluteFill, useVideoConfig} from "remotion";
import {color, fontFamily} from "./tokens";

export const Frame: React.FC<{id?: string; children?: React.ReactNode}> = ({id, children}) => {
  const {width, height} = useVideoConfig();
  const short = height > width;
  return (
    <AbsoluteFill style={{backgroundColor: color.fond, fontFamily, color: color.blanc}}>
      <AbsoluteFill
        style={{
          padding: short ? "96px 72px 280px" : "72px 96px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {children}
      </AbsoluteFill>
      {id ? (
        <div
          style={{
            position: "absolute",
            left: 28,
            bottom: short ? 220 : 24,
            color: color.gris,
            fontSize: 18,
            letterSpacing: "0.08em",
          }}
        >
          {id}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
