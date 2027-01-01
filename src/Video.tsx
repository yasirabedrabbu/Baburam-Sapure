import React, {useEffect, useLayoutEffect, useState} from "react";
import {useThree} from "@react-three/fiber";
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame} from "remotion";
import "@fontsource/hind-siliguri/bengali-700.css";
import {useLevel} from "./audio";
import {Captions} from "./Captions";
import {C, CUTS, FPS, H, MOODS, ShotName, W} from "./config";
import {CUES} from "./data/srt";
import {V3} from "./three/common";
import {Basket, Shell, Sparkles} from "./three/Props";
import {Sapure} from "./three/Sapure";
import {Snake} from "./three/Snake";
import {Background, Floor} from "./three/Stage";

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

/** position and look-at target; age = seconds since the cut */
const view = (shot: ShotName, age: number, t: number): [V3, V3] => {
  const k = Math.min(1, age / 2);
  const a = Math.sin(t * 0.55) * 0.55;
  switch (shot) {
    case "face": return [[0.2 - k * 0.2, 3, 5 - k * 0.8], [0, 2.9, -0.7]];
    case "wide": return [[0, 4.2, 12.5 + k * 2], [0, 2.1, 0]];
    case "low": return [[-1.5 + k * 0.6, 0.45, 10.5 - k], [0, 2.4, 0]];
    case "mid": return [[0.6 - k * 0.6, 3, 11 - k * 0.8], [0, 1.9, 0]];
    case "basket": return [[0, 3.6 - k * 0.5, 7.5 - k * 0.7], [0, 1.1, 1]];
    case "orbit": return [[Math.sin(a) * 11.5, 3.3, Math.cos(a) * 11.5], [0, 1.9, 0]];
    case "snakeL": return [[-2.5 + k * 0.5, 2.2, 6], [-1.35, 2.15, 1.2]];
    case "snakeR": return [[2.5 - k * 0.5, 2.2, 6], [1.35, 2.15, 1.2]];
    case "top": return [[0, 7.5 - k, 9], [0, 1, 0.5]];
    default: return [[0, 2.6, 10 - k], [0, 2.2, 0]];
  }
};

const Camera: React.FC<{position: V3; target: V3}> = ({position, target}) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(...position);
    camera.lookAt(...target);
    camera.updateMatrixWorld();
  });
  return null;
};

export const Video: React.FC = () => {
  const [handle] = useState(() => delayRender("font"));
  useEffect(() => {
    document.fonts.load('700 70px "Hind Siliguri"', "বাংলা").then(() => continueRender(handle));
  }, [handle]);

  const frame = useCurrentFrame();
  const t = frame / FPS;
  const level = useLevel(t);
  const between = (a: number, b: number) => t >= a && t < b;

  const cut = [...CUTS].reverse().find((c) => c.at <= t)!;
  const [position, target] = view(cut.shot, t - cut.at, t);
  const moodIndex = MOODS.filter((m) => m.at <= t).length - 1;
  // between 33 s and 43 s the colour alternates on each cut
  const mood = between(33, 43) && CUTS.indexOf(cut) % 2
    ? {light: "#FFD23F", top: "#241303", bottom: "#8C6414"}
    : MOODS[moodIndex];

  const cue = CUES.find((c) => t >= c.start && t < c.end);
  const vowels = cue?.text.match(/[া-ৌঅ-ঔ]/g) ?? ["া", "ো"];
  const vowel = cue ? vowels[Math.floor(((t - cue.start) / (cue.end - cue.start)) * vowels.length)] : "";
  const open = cue?.sung ? Math.max(0, Math.min(1, (level - 0.08) * 1.6)) * (/[িীেইঈএ]/.test(vowel) ? 0.55 : 1) : 0;

  const eyes = t < 3 ? 0.08 : interpolate(t, [3, 3.4], [0.08, 1], clamp) * (frame % 190 < 9 ? 0.08 : 1);
  const snake = {
    frame, level, rise: interpolate(t, [10.6, 12.8], [0, 1], clamp), blind: between(14.767, 16.48),
    hat: t >= 33, shades: between(48, 55),
    spin: interpolate(t, [20.3, 22.1], [0, Math.PI * 2], clamp) + interpolate(t, [44.3, 46.3], [0, Math.PI * 2], clamp),
  };
  const lines = between(23, 26) || between(33, 43) || between(48, 55);
  const fade = interpolate(t, [59.5, 61.5], [0, 1], clamp);
  const intro = interpolate(t, [0, 2], [0.15, 1], clamp);

  const lights = (
    <>
      <hemisphereLight args={[mood.light, "#241024", 0.9 * intro]} />
      <directionalLight position={[3, 6, 8]} intensity={1.6 * intro} color="#FFF1DC" />
      <directionalLight position={[-5, 4, -4]} intensity={2.4} color={mood.light} />
      <pointLight position={[0, 0.6, 2.8]} intensity={9 * intro} color={C.gold} />
    </>
  );

  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${mood.top}, ${mood.bottom} 62%, ${mood.top})`}}>
      <AbsoluteFill style={{filter: cut.shot === "face" ? "blur(6px)" : "blur(2.5px)"}}>
        <ThreeCanvas width={W} height={H} camera={{fov: 40}} gl={{alpha: true}}>
          <fog attach="fog" args={[mood.bottom, 18, 52]} />
          <Camera position={position} target={target} />
          {lights}
          <Background frame={frame} light={mood.light} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{filter: "saturate(1.15) contrast(1.06)"}}>
        <ThreeCanvas width={W} height={H} camera={{fov: 40}} gl={{alpha: true}}>
          <Camera position={position} target={target} />
          {lights}
          <Floor frame={frame} light={mood.light} level={level} />
          <Sapure frame={frame} t={t} open={open} eyes={eyes} shades={snake.shades}
            stick={between(37.95, 44.25) || between(53.5, 55.38)} flute={between(33.2, 37.9)} />
          <Snake side={-1} {...snake} />
          <Snake side={1} {...snake} />
          <Basket lid={interpolate(t, [10.2, 11.6], [0, 1], clamp)} />
          {between(43, 48) && [-1.5, 1.5].map((x) => <Shell key={x} x={x} frame={frame} level={level} />)}
          <Sparkles frame={frame} color={mood.light} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{background: mood.light, mixBlendMode: "soft-light", opacity: 0.28}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, transparent 55%, ${C.ink} 125%)`, opacity: 0.8}} />
      {lines && (
        <svg width={W} height={H} style={{position: "absolute"}}>
          {Array.from({length: 46}, (_, k) => {
            const a = (k / 46) * Math.PI * 2;
            const r = 700 + random(`l${k}-${Math.floor(frame / 4)}`) * 300;
            return <path key={k} stroke={C.white} strokeWidth={3 + random(`w${k}`) * 6} opacity={0.15 + level * 0.3}
              d={`M ${540 + Math.cos(a) * r} ${860 + Math.sin(a) * r} L ${540 + Math.cos(a) * 1400} ${860 + Math.sin(a) * 1400}`} />;
          })}
        </svg>
      )}
      <Captions frame={frame} />
      {fade > 0 && <AbsoluteFill style={{background: C.ink, opacity: fade}} />}
      <Audio src={staticFile("audio.wav")} />
    </AbsoluteFill>
  );
};