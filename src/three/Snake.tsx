import React, {useEffect, useMemo} from "react";
import * as THREE from "three";
import {C} from "../config";
import {Ball, Bone, Toy, V3} from "./common";

type Props = {side: -1 | 1; frame: number; rise: number; level: number; blind: boolean; hat: boolean; shades: boolean; spin: number};

export const Snake: React.FC<Props> = ({side, frame, rise, level, blind, hat, shades, spin}) => {
  const sway = Math.sin(frame / 14 + (side > 0 ? Math.PI : 0));
  const head: V3 = [
    side * (0.25 + rise * 1.25) + sway * 0.22 * rise,
    0.6 + rise * (1.55 + level * 0.3) + Math.abs(Math.cos(frame / 18)) * 0.15,
    1.25,
  ];
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.15, 0.4, 1.3),
      new THREE.Vector3(side * (0.6 + rise * 0.9), 0.8 + rise * 0.15, 1.35),
      new THREE.Vector3(side * (0.4 + rise * 0.5) - sway * 0.3, 0.7 + rise * 0.9, 1.1),
      new THREE.Vector3(head[0], head[1] - 0.2, head[2] - 0.08),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.19, 18, false);
  }, [side, rise, sway, head[0], head[1]]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  if (rise <= 0.02) return null;
  const color = side < 0 ? C.green : C.orange;

  return (
    <group>
      <mesh geometry={geometry}><Toy color={color} /></mesh>
      <group position={head} rotation={[0, spin - side * 0.2, sway * 0.15]} scale={0.4 + 0.6 * rise}>
        <Ball p={[0, 0, -0.08]} r={0.52} s={[1.15, 1.1, 0.42]} color={color} />
        <Ball p={[0, 0.06, 0.1]} r={0.34} color={color} />
        <Ball p={[0, -0.3, 0.14]} r={0.22} s={[1, 1.3, 0.5]} color={C.cream} />
        {[-1, 1].map((s) =>
          blind ? (
            <Bone key={s} a={[s * 0.06, 0.14, 0.45]} b={[s * 0.28, 0.16, 0.4]} r={0.028} color={C.hair} />
          ) : (
            <group key={s}>
              <Ball p={[s * 0.18, 0.18, 0.33]} r={0.17} color={C.white} />
              <Ball p={[s * 0.17, 0.18, 0.49]} r={0.075} color={C.hair} />
              <Ball p={[s * 0.14, 0.22, 0.56]} r={0.022} color={C.white} emissive={1} />
            </group>
          )
        )}
        <Bone a={[-0.13, -0.08, 0.43]} b={[0, -0.13, 0.46]} r={0.022} color={C.hair} />
        <Bone a={[0, -0.13, 0.46]} b={[0.13, -0.08, 0.43]} r={0.022} color={C.hair} />
        {Math.sin(frame / 8 + side) > 0.4 && <Bone a={[0, -0.14, 0.45]} b={[0, -0.3, 0.72]} r={0.025} color={C.red} />}
        {shades && !blind && [-1, 1].map((s) => <Ball key={s} p={[s * 0.18, 0.19, 0.54]} r={0.16} s={[1.1, 0.75, 0.2]} color="#0B0B1A" />)}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.15, -0.5, 0.26]} rotation={[0, 0, (s * Math.PI) / 2]}>
            <coneGeometry args={[0.13, 0.28, 20]} />
            <Toy color={C.red} />
          </mesh>
        ))}
        <Ball p={[0, -0.5, 0.3]} r={0.07} color={C.gold} emissive={0.4} />
        {hat && (
          <group position={[0, 0.5, 0.05]} rotation={[0, 0, -side * 0.18]}>
            <mesh><cylinderGeometry args={[0.4, 0.4, 0.07, 32]} /><Toy color="#15101F" /></mesh>
            <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.25, 0.25, 0.44, 32]} /><Toy color="#15101F" /></mesh>
            <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.262, 0.262, 0.1, 32]} /><Toy color={C.red} emissive={0.4} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
};