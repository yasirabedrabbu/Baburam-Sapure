import React, {useEffect, useLayoutEffect, useState} from "react";
import {useThree} from "@react-three/fiber";
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame} from "remotion";
import * as THREE from "three";
import "@fontsource/hind-siliguri/bengali-700.css";
import {useLevel} from "./audio";
import {Captions} from "./Captions";
import {C, CUTS, FPS, H, MOODS, ShotName, W} from "./config";
import {CUES} from "./data/srt";
import {V3} from "./three/common";
import {Env, Filters, Particles} from "./three/fx";
import {Basket, Shell} from "./three/Props";
import {Sapure} from "./three/Sapure";
import {Snake} from "./three/Snake";
import {Background, Floor, VolumetricFog, Water} from "./three/Stage";

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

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
    case "snakeL": return [[-1.5, 2.25, 5.8 - k * 0.5], [-1.5, 2.15, 1.2]];
    case "snakeR": return [[1.5, 2.25, 5.8 - k * 0.5], [1.5, 2.15, 1.2]];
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

/** Every solid mesh casts and receives soft shadows. */
const Shadows: React.FC = () => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        const solid = !(o.material as THREE.Material).transparent;
        o.castShadow = solid;
        o.receiveShadow = solid;
      }
    });
  });
  return null;
};

const Lens: React.FC = () => (
  <svg width={0} height={0} style={{position: "absolute"}}>
    <filter id="lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
      <feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
      <feOffset in="r" dx="2" result="ro" />
      <feOffset in="b" dx="-2" result="bo" />
      <feBlend in="ro" in2="g" mode="screen" result="rg" />
      <feBlend in="rg" in2="bo" mode="screen" />
    </filter>
  </svg>
);

const Grain: React.FC<{frame: number}> = ({frame}) => (
  <svg width={W / 4} height={H / 4} style={{position: "absolute", transform: "scale(4)", transformOrigin: "0 0", mixBlendMode: "overlay", opacity: 0.09}}>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={Math.floor(frame / 3) % 10} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>
);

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
  const [base, target] = view(cut.shot, t - cut.at, t);
  // handheld camera: small, slow, layered movement
  const position: V3 = [
    base[0] + Math.sin(t * 2.3) * 0.035 + Math.sin(t * 5.1) * 0.012,
    base[1] + Math.cos(t * 1.9) * 0.03 + Math.sin(t * 4.3) * 0.01,
    base[2],
  ];
  const moodIndex = MOODS.filter((m) => m.at <= t).length - 1;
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
  // 3D audio: distance attenuation from camera to performer center [0, 2, 0]
  const camDist = Math.hypot(position[0], position[1] - 2, position[2]);
  const audioVol = Math.max(0.78, Math.min(1, 1.08 - (camDist - 4) * 0.022));

  const lights = (
    <>
      <hemisphereLight args={[mood.light, "#2A1520", 0.52 * intro]} />
      <directionalLight
        position={[4.5, 6, 5]} intensity={2.9 * intro} color="#FFD4A0" castShadow
        shadow-mapSize={[2048, 2048]} shadow-normalBias={0.03} shadow-radius={6}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={7} shadow-camera-bottom={-5}
      />
      <directionalLight position={[-5, 4, -3]} intensity={3.4} color={mood.light} />
      <pointLight position={[-2.5, 1, 3]} intensity={4.2 * intro} color="#6FA8FF" />
      <pointLight position={[0, 0.45, 2.2]} intensity={3.2 * intro} color="#FF9E5E" distance={7} decay={2} />
    </>
  );

  const dofBlur = cut.shot === "face" ? 8 : ["basket", "snakeL", "snakeR"].includes(cut.shot) ? 5.5 : 3;

  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${mood.top}, ${mood.bottom} 62%, ${mood.top})`}}>
      <Filters light={mood.light} />
      <Lens />
      <AbsoluteFill style={{filter: "url(#lens)"}}>
        <AbsoluteFill style={{filter: "url(#grade)"}}>
          <AbsoluteFill style={{filter: `url(#bloom) blur(${dofBlur}px)`}}>
            <ThreeCanvas width={W} height={H} camera={{fov: 38}} gl={{alpha: true}}>
              <fog attach="fog" args={[mood.bottom, 16, 48]} />
              <Camera position={position} target={target} />
              <Env intensity={0.28 * intro} />
              {lights}
              <Background frame={frame} light={mood.light} />
              <VolumetricFog frame={frame} light={mood.light} />
            </ThreeCanvas>
          </AbsoluteFill>
          <AbsoluteFill style={{filter: "url(#bloom)"}}>
            <ThreeCanvas width={W} height={H} shadows="soft" camera={{fov: 38}} gl={{alpha: true}}>
              <Camera position={position} target={target} />
              <Env intensity={0.55 * intro} />
              {lights}
              <Floor frame={frame} light={mood.light} level={level} />
              <Water frame={frame} light={mood.light} level={level} />
              <Sapure frame={frame} t={t} open={open} eyes={eyes} shades={snake.shades}
                stick={between(37.95, 44.25) || between(53.5, 55.38)} flute={between(33.2, 37.9)} />
              <Snake side={-1} {...snake} />
              <Snake side={1} {...snake} />
              <Basket lid={interpolate(t, [10.2, 11.6], [0, 1], clamp)} />
              {between(43, 48) && [-1.5, 1.5].map((x) => <Shell key={x} x={x} frame={frame} level={level} />)}
              <Particles frame={frame} color={mood.light} level={level} />
              <Shadows />
            </ThreeCanvas>
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, transparent 55%, ${C.ink} 125%)`, opacity: 0.8}} />
      <Grain frame={frame} />
      {/* Subtle cinematic letterbox framing */}
      <div style={{position: "absolute", top: 0, left: 0, right: 0, height: 84, background: `linear-gradient(180deg, ${C.ink}, transparent)`, opacity: 0.72, pointerEvents: "none"}} />
      <div style={{position: "absolute", bottom: 0, left: 0, right: 0, height: 84, background: `linear-gradient(0deg, ${C.ink}, transparent)`, opacity: 0.72, pointerEvents: "none"}} />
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
      <Audio src={staticFile("audio.wav")} volume={audioVol} />
    </AbsoluteFill>
  );
};