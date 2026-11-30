import React from "react";
import {CalculateMetadataFunction, Composition} from "remotion";
import {Film} from "./Film";

const fps = 30;

const calculateMetadata: CalculateMetadataFunction<Record<string, unknown>> = async () => {
  // Only run in Node.js (during render), not in browser (Studio preview)
  if (typeof process === "undefined" || !process.versions?.node) {
    return {durationInFrames: fps * 10};
  }
  const fs = await import("fs");
  const path = await import("path");
  const file = path.resolve(process.cwd(), "transcript.json");
  if (!fs.existsSync(file)) {
    return {durationInFrames: fps * 10};
  }
  const data = JSON.parse(fs.readFileSync(file, "utf8")) as {
    words?: Array<{end?: number}>;
  };
  const words = data.words ?? [];
  const last = words.length ? Number(words[words.length - 1].end ?? 0) : 10;
  return {durationInFrames: Math.max(fps, Math.ceil((last + 0.4) * fps))};
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="__SLUG__"
      component={Film}
      calculateMetadata={calculateMetadata}
      durationInFrames={fps * 10}
      fps={fps}
      width={__WIDTH__}
      height={__HEIGHT__}
    />
  );
};
