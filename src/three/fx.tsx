import React, {useEffect, useLayoutEffect, useMemo} from "react";
import {useThree} from "@react-three/fiber";
import {random} from "remotion";
import * as THREE from "three";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
import {C} from "../config";
import {V3} from "./common";

/** Soft studio reflections for the PBR materials. */
export const Env: React.FC<{intensity: number}> = ({intensity}) => {
  const {gl, scene} = useThree();
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  useLayoutEffect(() => {
    scene.environmentIntensity = intensity;
  });
  return null;
};

const halo = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.4)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
};

/** Many glowing dots in one draw call. */
export const GlowPoints: React.FC<{points: V3[]; colors: string[]; size: number; opacity?: number}> = ({points, colors, size, opacity = 0.9}) => {
  const map = useMemo(halo, []);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(points.flat()), 3));
    const rgb = points.flatMap((_, i) => new THREE.Color(colors[i % colors.length]).toArray());
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(rgb), 3));
    return g;
  }, [points, colors]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial map={map} size={size} opacity={opacity} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </points>
  );
};

/** Embers rising from the lamps and fireflies drifting around. */
export const Particles: React.FC<{frame: number; color: string; level: number}> = ({frame, color, level}) => {
  const embers: V3[] = Array.from({length: 90}, (_, i) => {
    const a = (random(`ea${i}`) * Math.PI) * 2;
    const life = (random(`el${i}`) + frame * (0.004 + random(`es${i}`) * 0.004)) % 1;
    return [Math.sin(a) * 4.1 + Math.sin(frame / 30 + i) * 0.15 * life, 0.3 + life * 2.6, Math.cos(a) * 4.1];
  });
  const flies: V3[] = Array.from({length: 45}, (_, i) => [
    (random(`fx${i}`) - 0.5) * 11 + Math.sin(frame / 50 + i) * 0.5,
    0.5 + random(`fy${i}`) * 5 + Math.cos(frame / 40 + i * 2) * 0.35,
    (random(`fz${i}`) - 0.5) * 7,
  ]);
  const mist: V3[] = Array.from({length: 54}, (_, i) => {
    const a = (i / 54) * Math.PI * 2 + frame * 0.0025;
    const r = 5.2 + random(`mr${i}`) * 3.8;
    return [Math.sin(a) * r, 0.14 + Math.sin(frame / 45 + i * 1.7) * 0.08, Math.cos(a) * r];
  });
  return (
    <group>
      <GlowPoints points={embers} colors={[C.gold, C.yellow]} size={0.13} />
      <GlowPoints points={flies} colors={[color, C.yellow, C.white]} size={0.18 + level * 0.14} />
      <GlowPoints points={mist} colors={[color, C.cream]} size={0.34 + level * 0.12} opacity={0.32} />
    </group>
  );
};

/** Screen-space bloom and a three-point colour grade, applied with CSS url(#...). */
export const Filters: React.FC<{light: string}> = ({light}) => {
  const rgb = [1, 3, 5].map((i) => parseInt(light.slice(i, i + 2), 16) / 255);
  // deep cool shadows, warm highlights, a little of the mood colour in the middle
  const curve = (base: number[], v: number) => base.map((x, i) => x + (v - 0.5) * [0.02, 0.05, 0.07, 0.04, 0][i]).join(" ");
  return (
    <svg width={0} height={0} style={{position: "absolute"}}>
      <filter id="bloom" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" result="bright" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  1.4 1.8 0.7 0 -3.1" />
        <feGaussianBlur in="bright" stdDeviation="4" result="near" />
        <feGaussianBlur in="bright" stdDeviation="18" result="wide" />
        <feMerge result="glow"><feMergeNode in="wide" /><feMergeNode in="near" /></feMerge>
        <feBlend in="glow" in2="SourceGraphic" mode="screen" />
      </filter>
      <filter id="grade" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="table" tableValues={curve([0, 0.15, 0.48, 0.81, 0.97], rgb[0])} />
          <feFuncG type="table" tableValues={curve([0.005, 0.16, 0.46, 0.77, 0.94], rgb[1])} />
          <feFuncB type="table" tableValues={curve([0.04, 0.2, 0.45, 0.72, 0.9], rgb[2])} />
        </feComponentTransfer>
        <feColorMatrix type="saturate" values="1.1" />
      </filter>
    </svg>
  );
};