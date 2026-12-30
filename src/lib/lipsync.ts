import type { TimelineLine } from "./types";

export const activeLine = (lines: TimelineLine[], t: number) =>
  lines.find((l) => t >= l.start && t < l.start + l.duration);

export const activeWordIndex = (line: TimelineLine, t: number) => {
  const local = t - line.start;
  return line.words.findIndex((w) => local >= w.start && local <= w.end + 0.08);
};

/** 0 = closed, 1 = wide open. */
export const mouthOpenness = (line: TimelineLine | undefined, t: number) => {
  if (!line) return 0;
  const speaking = line.words.length === 0 || activeWordIndex(line, t) !== -1;
  if (!speaking) return 0.05;
  return 0.35 + 0.65 * Math.abs(Math.sin((t - line.start) * 17));
};
