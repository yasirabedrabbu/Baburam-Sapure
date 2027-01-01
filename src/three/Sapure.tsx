import React from "react";
import {C} from "../config";
import {Ball, Bone, Toy} from "./common";

type Props = {frame: number; t: number; open: number; eyes: number; shades: boolean; stick: boolean; flute: boolean};

export const Sapure: React.FC<Props> = ({frame, t, open, eyes, shades, stick, flute}) => {
  const dance = t > 6 ? 1 : 0;
  const beat = (t / 0.925) * Math.PI;
  const lift = (s: number) => Math.max(0, Math.sin(beat) * s) * 0.55 * dance;
  const sway = Math.sin(beat / 2) * 0.09 * dance;
  const wave = Math.sin(beat) * 0.35;
  return (
    <group position={[0, Math.abs(Math.sin(beat)) * 0.12 * dance, -0.7]} rotation={[0, sway * 2, sway]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bone a={[s * 0.25, 1.15, 0]} b={[s * (0.35 + lift(s) * 0.4), 0.65 + lift(s) * 0.5, lift(s)]} r={0.2} color={C.white} />
          <Bone a={[s * (0.35 + lift(s) * 0.4), 0.65 + lift(s) * 0.5, lift(s)]} b={[s * 0.4, 0.15 + lift(s), lift(s) * 0.5]} r={0.13} color={C.white} />
          <Ball p={[s * 0.42, 0.1 + lift(s), 0.15 + lift(s) * 0.5]} r={0.17} s={[1, 0.65, 1.7]} color={C.wood} />
        </group>
      ))}
      <mesh position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.46, 0.58, 1.15, 32]} />
        <Toy color={C.gold} />
      </mesh>
      <mesh position={[0, 1.72, 0]}>
        <cylinderGeometry args={[0.51, 0.6, 0.98, 32, 1, true, 0.45, Math.PI * 2 - 0.9]} />
        <meshPhysicalMaterial color={C.red} clearcoat={1} roughness={0.3} side={2} />
      </mesh>
      {[1.95, 1.7, 1.45].map((y) => <Ball key={y} p={[0, y, 0.55]} r={0.05} color={C.yellow} emissive={0.5} />)}
      <mesh position={[0, 1.14, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.16, 32]} />
        <Toy color={C.teal} />
      </mesh>

      {[-1, 1].map((s) => {
        const playing = flute && s > 0;
        const elbow: [number, number, number] = [s * 0.92, 1.7 + wave * s * 0.4, 0.15];
        const hand: [number, number, number] = playing ? [0.25, 2.25, 0.75] : [s * 1.05, 2.25 + wave * s, 0.35];
        return (
          <group key={s}>
            <Bone a={[s * 0.45, 2.08, 0]} b={elbow} r={0.15} color={C.gold} />
            <Bone a={elbow} b={hand} r={0.12} color={C.gold} />
            <Ball p={hand} r={0.17} color={C.skin} />
            {stick && s > 0 && (
              <Bone a={[hand[0] - Math.sin(frame / 7) * 0.4, hand[1] - 0.45, hand[2]]} b={[hand[0] + Math.sin(frame / 7) * 1.1, hand[1] + 1.25, hand[2]]} r={0.055} color={C.wood} />
            )}
          </group>
        );
      })}
      {flute && (
        <group>
          <Bone a={[0, 2.5, 0.72]} b={[0.4, 1.95, 1]} r={0.06} color={C.wood} />
          <Ball p={[0.18, 2.24, 0.86]} r={0.15} color={C.straw} />
        </group>
      )}

      <group position={[0, 2.85, 0]} rotation={[0, Math.sin(beat / 2) * 0.18 * dance, -sway * 1.4]}>
        <Ball p={[0, 0, 0]} r={0.62} s={[1, 1.06, 0.95]} color={C.skin} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Ball p={[s * 0.62, -0.02, 0]} r={0.14} color={C.skin} />
            <Ball p={[s * 0.64, -0.19, 0.04]} r={0.055} color={C.gold} emissive={0.6} />
            <Ball p={[s * 0.22, 0.08, 0.54]} r={0.15} s={[1, Math.max(0.08, eyes), 0.6]} color={C.white} />
            {eyes > 0.3 && <Ball p={[s * 0.22, 0.08, 0.64]} r={0.065} color={C.hair} />}
            <Bone a={[s * 0.09, 0.27 + open * 0.05, 0.6]} b={[s * 0.37, 0.29 + open * 0.08, 0.54]} r={0.035} color={C.hair} />
            <Bone a={[s * 0.03, -0.17, 0.66]} b={[s * 0.34, -0.23, 0.58]} r={0.075} color={C.hair} />
            <Bone a={[s * 0.34, -0.23, 0.58]} b={[s * 0.52, -0.08, 0.46]} r={0.048} color={C.hair} />
            <Ball p={[s * 0.34, -0.08, 0.47]} r={0.1} s={[1, 0.7, 0.4]} color="#E0705A" />
          </group>
        ))}
        <Ball p={[0, -0.06, 0.63]} r={0.11} s={[0.9, 1.1, 1]} color={C.skin} />
        {open > 0.06 ? (
          <Ball p={[0, -0.36, 0.53]} r={0.14} s={[1, 0.2 + open, 0.4]} color="#4A1420" />
        ) : (
          <mesh position={[0, -0.28, 0.56]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.16, 0.028, 10, 24, Math.PI]} />
            <Toy color="#7A2430" />
          </mesh>
        )}
        {shades && (
          <group position={[0, 0.08, 0.68]}>
            {[-1, 1].map((s) => <Ball key={s} p={[s * 0.22, 0, 0]} r={0.18} s={[1.1, 0.8, 0.25]} color="#0B0B1A" />)}
            <Bone a={[-0.08, 0.04, 0]} b={[0.08, 0.04, 0]} r={0.02} color={C.gold} />
          </group>
        )}
        <Ball p={[0, 0.52, -0.05]} r={0.62} s={[1.08, 0.62, 1.05]} color={C.red} />
        {[0.42, 0.6].map((y, i) => (
          <mesh key={y} position={[0, y, -0.04]} rotation={[Math.PI / 2 + (i ? -0.22 : 0.16), 0, 0]}>
            <torusGeometry args={[0.6 - i * 0.07, 0.085, 14, 40]} />
            <Toy color={i ? C.gold : C.red} />
          </mesh>
        ))}
        <Ball p={[0, 0.55, 0.6]} r={0.11} color={C.cyan} emissive={0.8} />
        <Ball p={[0.08, 0.95, 0.45]} r={0.12} s={[0.6, 2.2, 0.4]} color={C.teal} />
      </group>
    </group>
  );
};