import {CUES} from "./data/srt";

export const W = 1080;
export const H = 1920;
export const FPS = 60;
export const C = {
  white: "#FFFFFF", yellow: "#FFE27A", red: "#D2343F", gold: "#F6B93B", ink: "#140A1E",
  skin: "#D08E62", hair: "#1A1014", teal: "#16807A", cyan: "#8EF0FF", green: "#57B04E",
  orange: "#EE8A34", cream: "#FBE5B0", wood: "#8A5530", straw: "#D9A84E", mud: "#9A6646",
} as const;

export type Mood = {at: number; light: string; top: string; bottom: string};
export const MOODS: Mood[] = [
  {at: 0, light: "#7F8CFF", top: "#060720", bottom: "#2B2466"},
  {at: 6, light: "#FFB45A", top: "#0E0B33", bottom: "#6A3560"},
  {at: 15, light: "#B25CFF", top: "#12062E", bottom: "#5A2390"},
  {at: 23, light: "#FF5C9A", top: "#2A0730", bottom: "#A02A60"},
  {at: 26, light: "#A66BFF", top: "#0D0830", bottom: "#46318C"},
  {at: 30, light: "#55E08A", top: "#03140F", bottom: "#1C5A40"},
  {at: 33, light: "#FF4E45", top: "#25040C", bottom: "#8C2026"},
  {at: 43, light: "#55C8FF", top: "#040C2A", bottom: "#1D4F8C"},
  {at: 55, light: "#FF6FD0", top: "#1B0633", bottom: "#A33C8A"},
];

export type ShotName = "face" | "wide" | "low" | "mid" | "basket" | "orbit" | "snakeL" | "snakeR" | "top" | "front";
const SECTIONS: [number, ShotName[]][] = [
  [0, ["face"]], [6, ["wide", "low"]], [10, ["basket", "mid"]], [15, ["orbit", "snakeL", "mid", "snakeR"]],
  [26, ["top", "orbit"]], [30, ["front", "face"]], [33, ["low", "snakeL", "wide", "snakeR"]],
  [43, ["orbit", "snakeR", "snakeL"]], [48, ["face", "orbit", "low"]], [55, ["wide"]],
];

// hard cut on every sung line; long lines are split about every 1.85 s
const times = [0, ...CUES.flatMap((c) => {
  const n = Math.max(1, Math.round((c.end - c.start) / 1.85));
  return Array.from({length: n}, (_, i) => c.start + (i * (c.end - c.start)) / n);
})];

export const CUTS = times.map((at, i) => {
  const [from, list] = [...SECTIONS].reverse().find(([s]) => at + 0.3 >= s)!;
  const index = times.slice(0, i).filter((x) => x + 0.3 >= from).length;
  return {at, shot: list[index % list.length]};
});