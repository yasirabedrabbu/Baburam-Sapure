import React, {useMemo} from "react";
import {random} from "remotion";
import * as THREE from "three";
import {C} from "../config";

export type V3 = [number, number, number];
type Kind = "skin" | "cloth" | "scale";

const cache: Partial<Record<Kind, THREE.CanvasTexture>> = {};
/** Light grey textures drawn in code; the material colour tints them. */
const surface = (kind: Kind) => {
  if (cache[kind]) return cache[kind]!;
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#F4F0EC";
  g.fillRect(0, 0, 512, 512);
  const r = (k: string, i: number) => random(`${kind}-${k}-${i}`);
  if (kind === "skin") {
    for (let i = 0; i < 70; i++) {
      g.fillStyle = i % 2 ? "rgba(190,80,60,0.07)" : "rgba(120,80,50,0.07)";
      g.beginPath(); g.arc(r("bx", i) * 512, r("by", i) * 512, 12 + r("br", i) * 38, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = i % 5 ? "rgba(110,60,45,0.28)" : "rgba(255,255,255,0.7)";
      g.beginPath(); g.arc(r("x", i) * 512, r("y", i) * 512, 0.6 + r("s", i) * 1.3, 0, Math.PI * 2); g.fill();
    }
  } else if (kind === "cloth") {
    g.fillStyle = "rgba(0,0,0,0.16)";
    for (let i = 0; i < 512; i += 8) { g.fillRect(i, 0, 3, 512); g.fillRect(0, i, 512, 3); }
  } else {
    g.strokeStyle = "rgba(0,0,0,0.38)";
    g.lineWidth = 4;
    for (let y = 0; y <= 16; y++)
      for (let x = 0; x <= 16; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16, y * 32, 18, 0, Math.PI); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  if (kind === "cloth") t.repeat.set(3, 2);
  if (kind === "scale") t.repeat.set(6, 3);
  cache[kind] = t;
  return t;
};

const kindOf = (color: string): Kind | null => {
  if (color === C.skin) return "skin";
  if (color === C.green || color === C.orange) return "scale";
  if (color === C.gold || color === C.red || color === C.teal) return "cloth";
  return null;
};

export const Toy: React.FC<{color: string; emissive?: number}> = ({color, emissive = 0.015}) => {
  const kind = kindOf(color);
  const map = kind ? surface(kind) : null;
  const skin = kind === "skin";
  const cloth = kind === "cloth";
  return (
    <meshPhysicalMaterial
      key={kind ?? "plain"}
      color={color} map={map} bumpMap={map} bumpScale={skin ? 1.5 : 2.5}
      roughness={skin ? 0.52 : cloth ? 0.8 : 0.32}
      clearcoat={skin ? 0.18 : cloth ? 0 : 0.6} clearcoatRoughness={skin ? 0.42 : 0.3}
      sheen={skin ? 0.95 : cloth ? 0.55 : 0} sheenColor={skin ? "#FF5A3C" : "#FFF0D0"} sheenRoughness={skin ? 0.45 : 0.5}
      emissive={skin ? "#C95232" : color} emissiveIntensity={skin ? 0.06 : emissive}
    />
  );
};

export const Ball: React.FC<{p: V3; r: number; color: string; s?: V3; emissive?: number}> = ({p, r, color, s, emissive}) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, 40, 30]} />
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
      <capsuleGeometry args={[r, length, 6, 20]} />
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