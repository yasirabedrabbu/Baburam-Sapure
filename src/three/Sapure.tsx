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
      {/* White kurta base */}
      <mesh position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.46, 0.58, 1.15, 32]} />
        <Toy color={C.white} />
      </mesh>
      {/* Dark patterned open jacket/vest */}
      <mesh position={[0, 1.72, 0]}>
        <cylinderGeometry args={[0.51, 0.6, 0.98, 32, 1, true, 0.48, Math.PI * 2 - 0.96]} />
        <meshPhysicalMaterial color="#3B3A1E" clearcoat={0.25} roughness={0.62} sheen={0.6} sheenColor="#E0B040" side={2} />
      </mesh>
      {/* Bold red trim along front edges of jacket */}
      {[-1, 1].map((s) => (
        <Bone key={`trim-${s}`} a={[s * 0.25, 2.2, 0.46]} b={[s * 0.29, 1.24, 0.54]} r={0.032} color={C.red} />
      ))}
      {/* Gold kurta buttons */}
      {[1.92, 1.66, 1.4].map((y) => (
        <mesh key={y} position={[0, y, 0.54]}>
          <sphereGeometry args={[0.036, 14, 10]} />
          <meshStandardMaterial color={C.gold} metalness={0.85} roughness={0.25} emissive={C.gold} emissiveIntensity={0.25} />
        </mesh>
      ))}
      {/* Gamcha scarf around neck */}
      <mesh position={[0, 2.23, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.085, 14, 36]} />
        <meshPhysicalMaterial color={C.red} roughness={0.85} sheen={0.5} sheenColor={C.cream} />
      </mesh>
      <mesh position={[0.24, 1.98, 0.44]} rotation={[0.08, 0.15, -0.1]}>
        <boxGeometry args={[0.16, 0.48, 0.05]} />
        <meshPhysicalMaterial color={C.cream} roughness={0.85} />
      </mesh>
      {/* Gold beaded necklace with glowing cyan diamond pendant */}
      {Array.from({length: 13}, (_, i) => {
        const u = (i / 12) * 2 - 1;
        const x = u * 0.32;
        const y = 1.92 + u * u * 0.28;
        const z = 0.49 - u * u * 0.14;
        return (
          <mesh key={`bead-${i}`} position={[x, y, z]}>
            <sphereGeometry args={[0.036, 12, 10]} />
            <meshStandardMaterial color={C.gold} metalness={0.92} roughness={0.2} emissive={C.gold} emissiveIntensity={0.25} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.84, 0.54]} scale={[0.9, 1.15, 0.55]}>
        <octahedronGeometry args={[0.11, 0]} />
        <meshBasicMaterial color="#00F5FF" toneMapped={false} />
      </mesh>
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
            <Bone a={[s * 0.45, 2.08, 0]} b={elbow} r={0.15} color="#3B3A1E" />
            <Bone a={elbow} b={hand} r={0.12} color="#3B3A1E" />
            {/* Red & gold wrist bangles */}
            <mesh position={[hand[0] * 0.94, hand[1] - 0.06, hand[2] * 0.92]} rotation={[Math.PI / 2, 0, s * 0.35]}>
              <torusGeometry args={[0.135, 0.025, 10, 20]} />
              <meshStandardMaterial color={C.gold} metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[hand[0] * 0.96, hand[1] - 0.02, hand[2] * 0.94]} rotation={[Math.PI / 2, 0, s * 0.35]}>
              <torusGeometry args={[0.138, 0.024, 10, 20]} />
              <meshPhysicalMaterial color={C.red} clearcoat={0.8} roughness={0.3} />
            </mesh>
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
            {/* Gold hoop earring */}
            <mesh position={[s * 0.65, -0.18, 0.02]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.075, 0.018, 10, 20]} />
              <meshStandardMaterial color={C.gold} metalness={0.92} roughness={0.2} emissive={C.gold} emissiveIntensity={0.3} />
            </mesh>
            {/* Expressive eyes with emerald iris & catchlight */}
            <Ball p={[s * 0.22, 0.08, 0.54]} r={0.155} s={[1, Math.max(0.08, eyes), 0.62]} color={C.white} />
            {eyes > 0.3 && (
              <>
                <Ball p={[s * 0.22, 0.08, 0.62]} r={0.085} s={[1, 1, 0.45]} color="#14D8B0" />
                <Ball p={[s * 0.22, 0.08, 0.65]} r={0.048} s={[1, 1, 0.4]} color={C.hair} />
                <Ball p={[s * 0.245, 0.115, 0.675]} r={0.022} color={C.white} emissive={0.9} />
              </>
            )}
            {/* Expressive eyebrows reacting to singing & beat */}
            <Bone a={[s * 0.08, 0.27 + open * 0.065, 0.6]} b={[s * 0.37, 0.3 + open * 0.09, 0.54]} r={0.036} color={C.hair} />
            {/* Iconic curled mustache */}
            <Bone a={[s * 0.03, -0.16, 0.66]} b={[s * 0.34, -0.22, 0.58]} r={0.075} color={C.hair} />
            <Bone a={[s * 0.34, -0.22, 0.58]} b={[s * 0.52, -0.07, 0.46]} r={0.046} color={C.hair} />
            <Ball p={[s * 0.34, -0.08, 0.47]} r={0.1} s={[1, 0.7, 0.4]} color="#E0705A" />
          </group>
        ))}
        <Ball p={[0, -0.06, 0.63]} r={0.11} s={[0.9, 1.1, 1]} color={C.skin} />
        {/* Upgraded lip-sync mouth with upper teeth & tongue */}
        {open > 0.06 ? (
          <group position={[0, -0.35, 0.55]}>
            <Ball p={[0, 0, 0]} r={0.155} s={[1.15, 0.28 + open * 0.92, 0.42]} color="#4A1420" />
            <Ball p={[0, 0.055 + open * 0.035, 0.035]} r={0.1} s={[1.35, 0.26, 0.25]} color={C.white} />
            <Ball p={[0, -0.05 - open * 0.03, 0.04]} r={0.08} s={[1.05, 0.38, 0.22]} color="#E05A6E" />
          </group>
        ) : (
          <mesh position={[0, -0.29, 0.57]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.16, 0.028, 10, 24, Math.PI]} />
            <Toy color="#7A2430" />
          </mesh>
        )}
        {/* Pointed goatee beard */}
        <mesh position={[0, -0.57, 0.52]} rotation={[Math.PI + 0.12, 0, 0]}>
          <coneGeometry args={[0.095, 0.32, 14]} />
          <Toy color={C.hair} />
        </mesh>
        {shades && (
          <group position={[0, 0.08, 0.68]}>
            {[-1, 1].map((s) => <Ball key={s} p={[s * 0.22, 0, 0]} r={0.18} s={[1.1, 0.8, 0.25]} color="#0B0B1A" />)}
            <Bone a={[-0.08, 0.04, 0]} b={[0.08, 0.04, 0]} r={0.02} color={C.gold} />
          </group>
        )}
        <Ball p={[0, 0.52, -0.05]} r={0.62} s={[1.08, 0.62, 1.05]} color={C.gold} />
        {[0.42, 0.6].map((y, i) => (
          <mesh key={y} position={[0, y, -0.04]} rotation={[Math.PI / 2 + (i ? -0.22 : 0.16), 0, 0]}>
            <torusGeometry args={[0.6 - i * 0.07, 0.085, 14, 40]} />
            <Toy color={i ? C.gold : C.red} />
          </mesh>
        ))}
        {/* Glowing cyan turban gem & red plume */}
        <mesh position={[0, 0.56, 0.62]} scale={[0.9, 1.1, 0.6]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshBasicMaterial color="#00F5FF" toneMapped={false} />
        </mesh>
        <Ball p={[0.08, 0.96, 0.44]} r={0.12} s={[0.58, 2.25, 0.38]} color={C.red} />
      </group>
    </group>
  );
};