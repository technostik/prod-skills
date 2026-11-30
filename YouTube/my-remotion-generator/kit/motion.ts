import {interpolate} from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const fade = (frame: number, fps: number, seconds = 0.35): number =>
  interpolate(frame, [0, seconds * fps], [0, 1], clamp);

export const rise = (frame: number, fps: number, px = 28): number =>
  interpolate(frame, [0, 0.45 * fps], [px, 0], clamp);

export const enter = (frame: number, fps: number): {opacity: number; transform: string} => ({
  opacity: fade(frame, fps),
  transform: `translateY(${rise(frame, fps)}px)`,
});
