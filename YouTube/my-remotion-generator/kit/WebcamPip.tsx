import React from "react";
import {OffthreadVideo, useVideoConfig} from "remotion";

export type Corner = "bas-droite" | "bas-gauche" | "haut-droite" | "haut-gauche";

const place = (corner: Corner, short: boolean): React.CSSProperties => {
  const inset = short ? 36 : 40;
  const bottom = short ? 240 : inset;
  if (corner === "bas-gauche") return {left: inset, bottom};
  if (corner === "haut-droite") return {right: inset, top: inset};
  if (corner === "haut-gauche") return {left: inset, top: inset};
  return {right: inset, bottom};
};

export const WebcamPip: React.FC<{src: string; corner?: Corner}> = ({src, corner = "bas-droite"}) => {
  const {width, height} = useVideoConfig();
  const short = height > width;
  const box = Math.round(width * (short ? 0.28 : 0.16));
  return (
    <div
      style={{
        position: "absolute",
        width: box,
        height: Math.round(box * 1.15),
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: "0 12px 40px rgba(0,0,0,0.45)",
        border: "1px solid rgba(244,246,249,0.35)",
        ...place(corner, short),
      }}
    >
      <OffthreadVideo src={src} volume={0} style={{width: "100%", height: "100%", objectFit: "cover"}} />
    </div>
  );
};
