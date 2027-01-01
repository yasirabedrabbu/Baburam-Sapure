import React, {useEffect, useState} from "react";
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame} from "remotion";
import "@fontsource/hind-siliguri/bengali-700.css";
import {useLevel} from "./audio";
import {Captions} from "./Captions";
import {BEATS, C, FPS, H, SHOTS, W} from "./config";
import {CUES} from "./data/srt";
import {Sapure} from "./Sapure";
import {Basket, Floor, Hanging, Sky, Village} from "./Set";
import {Snake} from "./Snake";

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

export const Video: React.FC = () => {
  const [handle] = useState(() => delayRender("font"));
  useEffect(() => {
    document.fonts.load('700 70px "Hind Siliguri"', "বাংলা").then(() => continueRender(handle));
  }, [handle]);

  const frame = useCurrentFrame();
  const t = frame / FPS;
  const level = useLevel(t);
  const between = (a: number, b: number) => t >= a && t < b;

  let i = 0;
  while (i + 1 < BEATS.length && BEATS[i + 1].at <= t) i++;
  const beat = BEATS[i];
  const prev = BEATS[Math.max(0, i - 1)];
  const since = frame - Math.round(beat.at * FPS);
  const p = spring({frame: since, fps: FPS, config: {damping: 200}, durationInFrames: 45});
  const mixShot = (k: "x" | "y" | "z") => SHOTS[prev.shot][k] + (SHOTS[beat.shot][k] - SHOTS[prev.shot][k]) * p;
  const orbit = between(48, 55) ? Math.sin((t - 48) * 1.4) : 0;
  const zoom = mixShot("z") * (1 + Math.min(since / FPS, 8) * 0.008 + level * 0.015);
  const shake = between(37.95, 44.2) ? Math.sin(frame * 2.1) * level * 14 : 0;
  const view = (depth: number) =>
    `translate(${540 + shake + orbit * (depth - 1) * 220} 960) scale(${1 + (zoom - 1) * depth}) translate(${-(540 + (mixShot("x") - 540) * depth)} ${-(960 + (mixShot("y") - 960) * depth)})`;

  // mouth: open follows loudness, shape follows the vowel being sung
  const cue = CUES.find((c) => t >= c.start && t < c.end);
  const vowels = cue?.text.match(/[া-ৌঅ-ঔ]/g) ?? ["া", "ো"];
  const vowel = cue ? vowels[Math.floor(((t - cue.start) / (cue.end - cue.start)) * vowels.length)] : "";
  const open = cue?.sung ? Math.max(0, Math.min(1, (level - 0.08) * 1.6)) * (/[িীেইঈএ]/.test(vowel) ? 0.55 : 1) : 0;
  const round = /[োোৌুূওঔউঊ]/.test(vowel) ? 1 : 0;

  const rise = interpolate(t, [10.6, 12.6], [0, 1], clamp);
  const lid = interpolate(t, [10.2, 11.4], [0, 1], clamp);
  const eyes = t < 3 ? 0.1 : interpolate(t, [3, 3.4], [0.1, 1], clamp) * (frame % 190 < 9 ? 0.1 : 1);
  const light = interpolate(t, [0.5, 3], [0, 1], clamp);
  const tint = between(33, 43) && Math.floor((t - 33) / 1.5) % 2 ? C.gold : beat.tint;
  const snakes = {frame, rise, level, blind: between(14.767, 16.48), hat: t >= 33, shades: between(48, 55)};
  const fade = interpolate(t, [59.5, 61.5], [0, 1], clamp);

  return (
    <AbsoluteFill style={{background: C.night, overflow: "hidden"}}>
      <AbsoluteFill style={{filter: "saturate(1.18) contrast(1.08)"}}>
        <svg width={W} height={H}>
          <g transform={view(0.35)}><Sky frame={frame} /></g>
          <g transform={view(0.65)}><Village frame={frame} /></g>
          <g transform={view(1)}>
            <Floor frame={frame} />
            {between(26, 30) && (
              <g fill={C.cyan}>
                {[420, 320, 220].map((r) => <ellipse key={r} cx={540} cy={1260} rx={r + level * 40} ry={(r + level * 40) * 0.3} opacity={0.25} />)}
              </g>
            )}
            <g style={{filter: `brightness(${light}) drop-shadow(0 0 ${8 + level * 18}px ${C.gold})`}}>
              <g transform={`translate(0 ${-Math.abs(Math.sin(frame / 14)) * (t > 6 ? 28 : 6)})`}>
                <Sapure frame={frame} open={open} round={round} eyes={eyes} shades={between(48, 55)}
                  stick={between(37.95, 44.25) || between(53.5, 55.38)} flute={between(33.2, 37.9)} />
              </g>
              <Snake side={-1} {...snakes} />
              <Snake side={1} {...snakes} />
              <Basket lid={lid} />
            </g>
            {between(10, 15) && <ellipse cx={540} cy={1250} rx={230} ry={330} fill={C.yellow} opacity={0.15 + level * 0.25} style={{mixBlendMode: "screen"}} />}
            {between(43, 48) && [245, 835].map((x) => (
              <g key={x} transform={`translate(${x} 990) scale(${1 + level * 0.08})`} fill={C.cyan} fillOpacity={0.18} stroke={C.cyan} strokeWidth={6}>
                <path d="M 0 -210 L 170 -90 L 150 140 L 0 230 L -150 140 L -170 -90 Z" />
                <path d="M 0 -210 L 0 230 M -170 -90 L 150 140 M 170 -90 L -150 140" fill="none" strokeWidth={3} />
              </g>
            ))}
          </g>
          <g transform={view(1.25)}><Hanging frame={frame} /></g>
          {Array.from({length: 45}, (_, k) => (
            <circle key={k} cx={random(`px${k}`) * W + Math.sin(frame / 40 + k) * 35}
              cy={(random(`py${k}`) * H - frame * (0.5 + random(`ps${k}`)) + H * 20) % H}
              r={2 + random(`pr${k}`) * 5 + level * 2} fill={C.yellow} opacity={0.5} />
          ))}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: tint, opacity: beat.strength, mixBlendMode: "soft-light"}} />
      <AbsoluteFill style={{background: tint, opacity: beat.strength * 0.25, mixBlendMode: "color"}} />
      {beat.lines && (
        <svg width={W} height={H} style={{position: "absolute"}}>
          {Array.from({length: 46}, (_, k) => {
            const a = (k / 46) * Math.PI * 2;
            const r = 680 + random(`l${k}-${Math.floor(frame / 4)}`) * 300;
            return <path key={k} stroke={C.white} strokeWidth={3 + random(`w${k}`) * 7} opacity={0.2 + level * 0.35}
              d={`M ${540 + Math.cos(a) * r} ${860 + Math.sin(a) * r} L ${540 + Math.cos(a) * 1400} ${860 + Math.sin(a) * 1400}`} />;
          })}
        </svg>
      )}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, transparent 55%, ${C.ink} 125%)`, opacity: 0.75}} />
      <Captions frame={frame} />
      {fade > 0 && <AbsoluteFill style={{background: C.ink, opacity: fade}} />}
      <Audio src={staticFile("audio.wav")} />
    </AbsoluteFill>
  );
};