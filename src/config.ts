export const W = 1080;
export const H = 1920;
export const FPS = 60;

export const C = {
  ink: "#1E1020", white: "#FFFFFF", skin: "#C8875C", shade: "#9E6040", hair: "#1A1014",
  red: "#D2343F", gold: "#F6B93B", yellow: "#FFE27A", teal: "#16807A", purple: "#6C3BB8",
  pink: "#E8558F", night: "#17163A", sky: "#2E2A6B", green: "#3E8E4F", darkGreen: "#1F5233",
  cobraA: "#57A84E", cobraB: "#E2873A", belly: "#F7E2A8", wood: "#8A5530", mud: "#A9714B",
  straw: "#D9A84E", moon: "#FFF3C4", cyan: "#8EF0FF", mouth: "#4A1420", tongue: "#E2626E",
} as const;

export type Shot = "face" | "wide" | "mid" | "snakes" | "front";
export const SHOTS: Record<Shot, {x: number; y: number; z: number}> = {
  face: {x: 540, y: 560, z: 2.4}, wide: {x: 540, y: 930, z: 1}, mid: {x: 540, y: 820, z: 1.3},
  snakes: {x: 540, y: 1000, z: 1.55}, front: {x: 540, y: 720, z: 1.55},
};

export type Beat = {at: number; shot: Shot; tint: string; strength: number; lines?: boolean};
export const BEATS: Beat[] = [
  {at: 0, shot: "face", tint: C.night, strength: 0.5},
  {at: 6, shot: "wide", tint: C.gold, strength: 0.25},
  {at: 10, shot: "mid", tint: C.gold, strength: 0.25},
  {at: 15, shot: "snakes", tint: C.purple, strength: 0.6},
  {at: 23, shot: "mid", tint: C.pink, strength: 0.55, lines: true},
  {at: 26, shot: "snakes", tint: C.purple, strength: 0.45},
  {at: 30, shot: "front", tint: C.green, strength: 0.6},
  {at: 33, shot: "mid", tint: C.red, strength: 0.4, lines: true},
  {at: 37.9, shot: "wide", tint: C.red, strength: 0.4, lines: true},
  {at: 43, shot: "snakes", tint: C.cyan, strength: 0.4},
  {at: 48, shot: "front", tint: C.purple, strength: 0.4, lines: true},
  {at: 55, shot: "wide", tint: C.pink, strength: 0.55},
];