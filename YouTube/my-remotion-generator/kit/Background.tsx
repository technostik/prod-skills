import React from "react";
import {AbsoluteFill, Img} from "remotion";

export const Background: React.FC<{src: string; veil?: number}> = ({src, veil = 0.62}) => (
  <AbsoluteFill>
    <Img src={src} style={{width: "100%", height: "100%", objectFit: "cover"}} />
    <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${veil})`}} />
  </AbsoluteFill>
);
