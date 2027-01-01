import React, {useMemo} from "react";
import * as THREE from "three";

export type V3 = [number, number, number];

export const Toy: React.FC<{color: string; emissive?: number}> = ({color, emissive = 0.06}) => (
  <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={1} clearcoatRoughness={0.2} emissive={color} emissiveIntensity={emissive} />
);

export const Ball: React.FC<{p: V3; r: number; color: string; s?: V3; emissive?: number}> = ({p, r, color, s, emissive}) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, 28, 20]} />
    <Toy color={color} emissive={emissive} />
  </mesh>
);

/** Rounded limb between two points. */
export const Bone: React.FC<{a: V3; b: V3; r: number; color: string}> = ({a, b, r, color}) => {
  const from = new THREE.Vector3(...a);
  const dir = new THREE.Vector3(...b).sub(from);
  const length = dir.length();
  const mid = from.clone().addScaledVector(dir, 0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <capsuleGeometry args={[r, length, 6, 16]} />
      <Toy color={color} />
    </mesh>
  );
};

let halo: THREE.CanvasTexture | null = null;
const haloTexture = () => {
  if (halo) return halo;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.3, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  halo = new THREE.CanvasTexture(c);
  return halo;
};

export const Glow: React.FC<{p: V3; size: number; color: string; opacity?: number}> = ({p, size, color, opacity = 0.8}) => {
  const map = useMemo(haloTexture, []);
  return (
    <sprite position={p} scale={[size, size, 1]}>
      <spriteMaterial map={map} color={color} opacity={opacity} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </sprite>
  );
};