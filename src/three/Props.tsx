import React from "react";
import {random} from "remotion";
import {C} from "../config";
import {Glow, Toy} from "./common";

export const Basket: React.FC<{lid: number}> = ({lid}) => (
  <group position={[0, 0, 1.3]}>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.72, 0.52, 0.58, 36, 1, true]} />
      <meshStandardMaterial color={C.straw} side={2} roughness={0.8} />
    </mesh>
    {[0.08, 0.24, 0.4, 0.58].map((y) => (
      <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52 + y * 0.34, 0.045, 10, 44]} />
        <Toy color={C.wood} />
      </mesh>
    ))}
    <group position={[lid * 4.5, 0.62 + Math.sin(lid * Math.PI) * 3.2 - lid * 0.5, -lid]} rotation={[lid * 7, 0, -lid * 5]}>
      <mesh><cylinderGeometry args={[0.74, 0.78, 0.12, 36]} /><Toy color={C.straw} /></mesh>
      <mesh position={[0, 0.13, 0]}><sphereGeometry args={[0.13, 16, 12]} /><Toy color={C.red} /></mesh>
    </group>
  </group>
);

export const Shell: React.FC<{x: number; frame: number; level: number}> = ({x, frame, level}) => (
  <group position={[x, 2.15, 1.25]} rotation={[0, frame / 70, 0]} scale={1 + level * 0.08}>
    <mesh>
      <icosahedronGeometry args={[0.9, 1]} />
      <meshPhysicalMaterial color={C.cyan} transparent opacity={0.2} roughness={0.05} metalness={0.1} clearcoat={1} depthWrite={false} flatShading />
    </mesh>
    <mesh>
      <icosahedronGeometry args={[0.91, 1]} />
      <meshBasicMaterial color={C.cyan} wireframe transparent opacity={0.45} />
    </mesh>
  </group>
);

export const Sparkles: React.FC<{frame: number; color: string}> = ({frame, color}) => (
  <group>
    {Array.from({length: 34}, (_, i) => {
      const y = (random(`py${i}`) * 5 + frame * (0.003 + random(`ps${i}`) * 0.006)) % 5;
      return (
        <Glow key={i} color={i % 3 ? color : C.yellow} size={0.08 + 0.18 * Math.abs(Math.sin(frame / 12 + i))}
          p={[(random(`px${i}`) - 0.5) * 7, y, (random(`pz${i}`) - 0.5) * 4]} />
      );
    })}
  </group>
);