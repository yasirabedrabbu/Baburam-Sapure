import React, {useLayoutEffect, useMemo, useRef} from "react";
import {random} from "remotion";
import * as THREE from "three";
import {C} from "../config";
import {Ball, Bone, Glow, V3} from "./common";

const Instances: React.FC<{items: {p: V3; ry: number; s?: number}[]; lift?: V3; color: string; glow?: boolean; children: React.ReactNode}> = ({items, lift = [0, 0, 0], color, glow, children}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.rotation.set(0, it.ry, 0);
      o.scale.setScalar(it.s ?? 1);
      o.updateMatrix();
      o.translateX(lift[0]); o.translateY(lift[1] * (it.s ?? 1)); o.translateZ(lift[2] * (it.s ?? 1));
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      {children}
      {glow ? <meshBasicMaterial color={color} toneMapped={false} /> : <meshStandardMaterial color={color} roughness={0.7} />}
    </instancedMesh>
  );
};

const ring = (n: number, r: number, s = 1) =>
  Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 + Math.PI / n;
    return {p: [Math.sin(a) * r, 0, Math.cos(a) * r] as V3, ry: a + Math.PI, s};
  });

export const Background: React.FC<{frame: number; light: string}> = ({frame, light}) => {
  const huts = useMemo(() => ring(14, 16, 1.5), []);
  const stars = useMemo(() => {
    const pos = new Float32Array(Array.from({length: 450}, (_, i) =>
      [(random(`x${i}`) - 0.5) * 90, random(`y${i}`) * 34, -34 - random(`z${i}`) * 6]).flat());
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <group>
      <points geometry={stars}><pointsMaterial color={C.white} size={0.16} fog={false} /></points>
      <mesh position={[0, 8.5, -30]}>
        <sphereGeometry args={[3.4, 40, 30]} />
        <meshBasicMaterial color={C.cream} fog={false} toneMapped={false} />
      </mesh>
      <Glow p={[0, 8.5, -29]} size={17} color={C.cream} opacity={0.55} />

      <Instances items={huts} lift={[0, 0.8, 0]} color={C.mud}><cylinderGeometry args={[1.15, 1.25, 1.6, 12]} /></Instances>
      <Instances items={huts} lift={[0, 2.2, 0]} color={C.straw}><coneGeometry args={[1.7, 1.4, 12]} /></Instances>
      <Instances items={huts} lift={[0, 0.55, 1.24]} color={C.gold} glow><boxGeometry args={[0.55, 1.05, 0.1]} /></Instances>
      <Instances items={huts} lift={[0.62, 1, 1.08]} color={C.yellow} glow><boxGeometry args={[0.3, 0.32, 0.1]} /></Instances>
      {huts.map((h, i) => <Glow key={i} p={[h.p[0] * 0.9, 1.1, h.p[2] * 0.9]} size={3.4} color={C.gold} opacity={0.3} />)}

      {[-8, -5.5, 5.8, 8.5].map((x, i) => {
        const height = 7 + (i % 2) * 1.5;
        const sway = Math.sin(frame / 60 + i) * 0.25;
        const top: V3 = [x + sway, height, -14];
        return (
          <group key={x}>
            <Bone a={[x, 0, -14]} b={top} r={0.16} color={C.wood} />
            {[0, 1, 2, 3, 4, 5, 6].map((k) => {
              const a = (k / 7) * Math.PI * 2;
              return <Bone key={k} a={top} b={[top[0] + Math.cos(a) * 1.7, top[1] - 0.5 + Math.sin(a) * 0.8, -14]} r={0.08} color="#1F5233" />;
            })}
          </group>
        );
      })}

      {Array.from({length: 11}, (_, i) => {
        const x = -5 + i;
        const y = 5.4 + (x * x) / 22 + Math.sin(frame / 40 + i) * 0.06;
        return (
          <group key={i}>
            <Bone a={[x, y + 0.6, -5]} b={[x, y, -5]} r={0.012} color={C.ink} />
            <Ball p={[x, y - 0.15, -5]} r={0.2} s={[1, 1.35, 1]} color={i % 2 ? C.red : C.gold} emissive={0.9} />
            <Glow p={[x, y - 0.15, -4.8]} size={1.3} color={i % 2 ? light : C.gold} opacity={0.6} />
          </group>
        );
      })}
    </group>
  );
};

const mandala = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  g.translate(512, 512);
  g.strokeStyle = "#FFFFFF";
  g.lineWidth = 9;
  [120, 240, 370, 495].forEach((r) => { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); });
  for (let i = 0; i < 16; i++) {
    g.rotate(Math.PI / 8);
    g.beginPath(); g.ellipse(305, 0, 62, 26, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(432, 0, 26, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(180, 0, 55, 20, 0, 0, Math.PI * 2); g.stroke();
  }
  return new THREE.CanvasTexture(c);
};

export const Floor: React.FC<{frame: number; light: string; level: number}> = ({frame, light, level}) => {
  const map = useMemo(mandala, []);
  const diyas = useMemo(() => ring(22, 4.1), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial color="#4A2E3A" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, frame / 600]}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial map={map} color={light} transparent opacity={0.65 + level * 0.35} depthWrite={false} toneMapped={false} />
      </mesh>
      <Instances items={diyas} lift={[0, 0.08, 0]} color={C.mud}><cylinderGeometry args={[0.17, 0.09, 0.15, 14]} /></Instances>
      <Instances items={diyas} lift={[0, 0.27, 0]} color={C.yellow} glow><coneGeometry args={[0.06, 0.24, 10]} /></Instances>
      {diyas.map((d, i) => <Glow key={i} p={[d.p[0], 0.3, d.p[2]]} size={0.75 + Math.sin(frame / 6 + i) * 0.1} color={C.gold} opacity={0.75} />)}
    </group>
  );
};