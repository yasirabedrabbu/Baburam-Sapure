import React from "react";
import {C, FPS} from "./config";
import {CUES} from "./data/srt";

export const Captions: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  const cue = CUES.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const label = cue.text.startsWith("♪");
  const words = label ? ["♪", "♪"] : cue.text.split(" ");
  const weights = words.map((w) => Array.from(w).length + 1);
  const total = weights.reduce((a, b) => a + b, 0);
  let passed = ((t - cue.start) / (cue.end - cue.start)) * total;
  let active = 0;
  while (active < words.length - 1 && passed > weights[active]) passed -= weights[active++];
  return (
    <div style={{position: "absolute", left: 40, right: 40, bottom: 190, display: "flex", justifyContent: "center"}}>
      <div style={{display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, padding: "18px 28px", borderRadius: 36,
        background: "rgba(22,10,24,0.78)", fontFamily: '"Hind Siliguri", sans-serif', fontWeight: 700, fontSize: 70, lineHeight: 1.35}}>
        {words.map((w, i) => (
          <span key={i} style={{display: "inline-block", padding: "0 14px", borderRadius: 18,
            color: i === active ? C.yellow : C.white, background: i === active && !label ? C.red : "transparent",
            transform: i === active ? "scale(1.08) rotate(-1.5deg)" : "none"}}>{w}</span>
        ))}
      </div>
    </div>
  );
};