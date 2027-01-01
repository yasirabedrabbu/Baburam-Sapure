import React, {useLayoutEffect, useMemo, useRef} from "react";
import {random} from "remotion";
import * as THREE from "three";
import {C} from "../config";
import {Bone, V3} from "./common";
import {GlowPoints} from "./fx";

type Item = {p: V3; s: V3; ry?: number; color: string};

const Instances: React.FC<{items: Item[]; children: React.ReactNode; map?: THREE.Texture; glow?: boolean; roughness?: number; metalness?: number}> = ({
  items, children, map, glow, roughness = 0.8, metalness = 0,
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const color = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(...it.s);
      o.rotation.set(0, it.ry ?? 0, 0);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
      ref.current!.setColorAt(i, color.set(it.color));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.instanceColor!.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      {children}
      {glow ? (
        <meshBasicMaterial toneMapped={false} />
      ) : (
        <meshStandardMaterial map={map} bumpMap={map} bumpScale={2} roughness={roughness} metalness={metalness} />
      )}
    </instancedMesh>
  );
};

/** Grey-scale textures drawn in code; the instance colour tints them. */
const texture = (kind: "straw" | "mud") => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#D8D8D8";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const v = Math.floor(120 + random(`${kind}v${i}`) * 135);
    g.fillStyle = `rgb(${v},${v},${v})`;
    const x = random(`${kind}x${i}`) * 256;
    const y = random(`${kind}y${i}`) * 256;
    g.fillRect(x, y, kind === "straw" ? 2 : 4, kind === "straw" ? 26 : 4);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const village = () => {
  const walls: Item[] = [], roofs: Item[] = [], knobs: Item[] = [], doors: Item[] = [], windows: Item[] = [];
  const lamps: V3[] = [];
  const count = 16;
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`hut-${k}-${i}`);
    const a = ((i + r("a") * 0.4) / count) * Math.PI * 2;
    const radius = 14.5 + r("r") * 3.5;
    const x = Math.sin(a) * radius, z = Math.cos(a) * radius;
    const ry = a + Math.PI;
    const w = 1.1 + r("w") * 0.55, h = 1.4 + r("h") * 0.9, rh = 1.2 + r("rh") * 0.9;
    const at = (turn: number, y: number, out: number): V3 => [x + Math.sin(ry + turn) * out, y, z + Math.cos(ry + turn) * out];
    walls.push({p: [x, h / 2, z], s: [w, h, w], color: ["#B9805A", "#C99A6B", "#9C6A52", "#B87058"][Math.floor(r("c") * 4)]});
    roofs.push({p: [x, h + rh / 2, z], s: [w * 1.5, rh, w * 1.5], color: ["#E0B25A", "#C98F45", "#D9A052"][Math.floor(r("t") * 3)]});
    knobs.push({p: [x, h + rh, z], s: [0.14, 0.24, 0.14], color: C.wood});
    doors.push({p: at(0, 0.52, w), s: [0.55, 1.02, 0.12], ry, color: C.gold});
    [-0.75, 0.75].forEach((turn, k) => {
      if (k === 0 || r("two") > 0.4) windows.push({p: at(turn, h * 0.68, w), s: [0.32, 0.34, 0.1], ry: ry + turn, color: C.yellow});
    });
    lamps.push(at(0, 0.9, w + 0.3));
  }
  return {walls, roofs, knobs, doors, windows, lamps};
};

const Lanterns: React.FC<{frame: number; light: string}> = ({frame, light}) => {
  const rows = [{n: 11, span: 5.2, y: 5.4, z: -5}, {n: 15, span: 9, y: 6.1, z: -10}];
  const all = rows.flatMap((row, k) =>
    Array.from({length: row.n}, (_, i) => {
      const u = (i / (row.n - 1)) * 2 - 1;
      const hook = row.y + u * u * 1.4;
      const sway = Math.sin(frame / 38 + i * 0.9 + k) * 0.08;
      return {p: [u * row.span + sway, hook - 0.5, row.z] as V3, hook, x: u * row.span, color: [C.gold, C.red, light][(i + k) % 3]};
    })
  );
  return (
    <group>
      <Instances items={all.map((l) => ({p: [l.x, l.hook - 0.18, l.p[2]] as V3, s: [0.015, 0.4, 0.015] as V3, color: C.ink}))}>
        <cylinderGeometry args={[1, 1, 1, 5]} />
      </Instances>
      <Instances items={all.map((l) => ({p: l.p, s: [0.2, 0.27, 0.2] as V3, color: l.color}))} glow><sphereGeometry args={[1, 18, 14]} /></Instances>
      <Instances metalness={0.8} roughness={0.3} items={all.flatMap((l) => [0.28, -0.28].map((d) => ({p: [l.p[0], l.p[1] + d, l.p[2]] as V3, s: [0.12, 0.07, 0.12] as V3, color: C.gold})))}>
        <cylinderGeometry args={[1, 1, 1, 14]} />
      </Instances>
      <GlowPoints points={all.map((l) => l.p)} colors={all.map((l) => l.color)} size={1.5} opacity={0.65} />
      {[-3, 0, 3].map((x) => <pointLight key={x} position={[x, 4.8, -4.6]} color={C.gold} intensity={8} />)}
    </group>
  );
};

export const Background: React.FC<{frame: number; light: string}> = ({frame, light}) => {
  const v = useMemo(village, []);
  const straw = useMemo(() => texture("straw"), []);
  const mud = useMemo(() => texture("mud"), []);
  const stars = useMemo(
    () => Array.from({length: 420}, (_, i): V3 => [(random(`x${i}`) - 0.5) * 90, random(`y${i}`) * 34, -34 - random(`z${i}`) * 6]),
    []
  );
  const starColors = useMemo(() => [C.white, C.cream], []);
  const lampColors = useMemo(() => [C.gold], []);
  return (
    <group>
      <GlowPoints points={stars} colors={starColors} size={0.45} />
      <mesh position={[0, 8.5, -30]}>
        <sphereGeometry args={[3.4, 40, 30]} />
        <meshBasicMaterial color={C.cream} fog={false} toneMapped={false} />
      </mesh>
      <Instances items={v.walls} map={mud}><cylinderGeometry args={[0.96, 1, 1, 24]} /></Instances>
      <Instances items={v.roofs} map={straw}><coneGeometry args={[1, 1, 24]} /></Instances>
      <Instances items={v.knobs}><sphereGeometry args={[1, 10, 8]} /></Instances>
      <Instances items={v.doors} glow><boxGeometry /></Instances>
      <Instances items={v.windows} glow><boxGeometry /></Instances>
      <GlowPoints points={v.lamps} colors={lampColors} size={3.6} opacity={0.4} />

      {[-8, -5.6, 5.8, 8.6].map((x, i) => {
        const height = 7 + (i % 2) * 1.5;
        const top: V3 = [x + Math.sin(frame / 60 + i) * 0.25, height, -13];
        return (
          <group key={x}>
            <Bone a={[x, 0, -13]} b={top} r={0.16} color={C.wood} />
            {[0, 1, 2, 3, 4, 5, 6].map((k) => {
              const a = (k / 7) * Math.PI * 2;
              return <Bone key={k} a={top} b={[top[0] + Math.cos(a) * 1.7, top[1] - 0.5 + Math.sin(a) * 0.8, -13]} r={0.08} color="#1F5233" />;
            })}
          </group>
        );
      })}
      <Lanterns frame={frame} light={light} />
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

/** Soft volumetric moonlight & warm lantern fog cones for night village depth. */
export const VolumetricFog: React.FC<{frame: number; light: string}> = ({frame, light}) => {
  const sway = Math.sin(frame / 90) * 0.18;
  return (
    <group>
      <mesh position={[1.8 + sway, 4.6, -2.5]} rotation={[0.18, 0, -0.32]}>
        <coneGeometry args={[3.8, 11.5, 24, 1, true]} />
        <meshBasicMaterial color={light} transparent opacity={0.045} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
      <mesh position={[-2.4 - sway, 4.4, -3.2]} rotation={[0.14, 0, 0.28]}>
        <coneGeometry args={[3.2, 10.5, 24, 1, true]} />
        <meshBasicMaterial color={C.cream} transparent opacity={0.032} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
    </group>
  );
};

/** Custom GLSL water shader surrounding the courtyard stage. */
export const Water: React.FC<{frame: number; light: string; level: number}> = ({frame, light, level}) => {
  const uniforms = useMemo(
    () => ({
      uTime: {value: 0},
      uColor: {value: new THREE.Color(light)},
      uDeep: {value: new THREE.Color("#070B1A")},
      uMoon: {value: new THREE.Color(C.cream)},
      uLevel: {value: 0},
    }),
    []
  );
  useLayoutEffect(() => {
    uniforms.uTime.value = frame / 60;
    uniforms.uColor.value.set(light);
    uniforms.uLevel.value = level;
  });

  const vertexShader = /* glsl */ `
    uniform float uTime;
    uniform float uLevel;
    varying vec3 vWorld;
    varying vec2 vUv;
    varying float vWave;
    void main() {
      vUv = uv;
      vec3 pos = position;
      float d = length(pos.xy);
      float w1 = sin(pos.x * 1.6 + uTime * 1.9) * cos(pos.y * 1.3 - uTime * 1.4);
      float w2 = sin(d * 3.2 - uTime * 3.1) * (0.6 + uLevel * 0.6);
      float w = (w1 * 0.035 + w2 * 0.025) * smoothstep(4.2, 6.0, d);
      pos.z += w;
      vWave = w;
      vec4 world = modelMatrix * vec4(pos, 1.0);
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `;

  const fragmentShader = /* glsl */ `
    uniform float uTime;
    uniform vec3 uColor;
    uniform vec3 uDeep;
    uniform vec3 uMoon;
    uniform float uLevel;
    varying vec3 vWorld;
    varying vec2 vUv;
    varying float vWave;
    void main() {
      float dist = length(vWorld.xz);
      vec3 n = normalize(vec3(
        cos(vWorld.x * 2.1 + uTime * 2.2) * 0.14 + sin(dist * 3.8 - uTime * 3.1) * 0.08,
        1.0,
        sin(vWorld.z * 2.0 - uTime * 1.8) * 0.14 + cos(dist * 3.8 - uTime * 3.1) * 0.08
      ));
      vec3 v = normalize(cameraPosition - vWorld);
      float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      vec3 moonDir = normalize(vec3(0.0, 0.35, -1.0));
      vec3 h = normalize(moonDir + v);
      float spec = pow(max(dot(n, h), 0.0), 72.0) * (1.2 + uLevel * 0.8);
      float rim = smoothstep(5.6, 4.35, dist) * (0.55 + 0.35 * sin(dist * 10.0 - uTime * 3.5));
      float outer = smoothstep(14.8, 9.5, dist);
      vec3 col = mix(uDeep, uColor * 0.55, fresnel * 0.75 + rim * 0.5);
      col += uMoon * spec * 1.15;
      col += uColor * rim * (0.5 + uLevel * 0.45);
      col += vec3(0.04, 0.06, 0.1) * smoothstep(-0.02, 0.04, vWave);
      gl_FragColor = vec4(col, 0.88 * outer);
    }
  `;

  return (
    <group>
      {/* Stone stage curb separating courtyard floor from water */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow castShadow>
        <torusGeometry args={[4.45, 0.11, 14, 72]} />
        <meshStandardMaterial color="#4B3242" roughness={0.62} metalness={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <ringGeometry args={[4.4, 15.2, 84, 16]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

export const Floor: React.FC<{frame: number; light: string; level: number}> = ({frame, light, level}) => {
  const map = useMemo(mandala, []);
  const spots = useMemo(() => Array.from({length: 24}, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return [Math.sin(a) * 4.1, 0, Math.cos(a) * 4.1] as V3;
  }), []);
  const flameColors = useMemo(() => [C.gold], []);
  const flames = spots.map((p, i): V3 => [p[0], 0.33 + Math.sin(frame / 7 + i) * 0.015, p[2]]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[14, 72]} />
        <meshPhysicalMaterial color="#3E2433" roughness={0.32} metalness={0.35} clearcoat={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, frame / 600]}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial map={map} color={light} transparent opacity={0.65 + level * 0.35} depthWrite={false} toneMapped={false} />
      </mesh>
      <Instances metalness={0.5} roughness={0.35} items={spots.map((p) => ({p: [p[0], 0.08, p[2]] as V3, s: [1, 1, 1] as V3, color: C.mud}))}>
        <cylinderGeometry args={[0.18, 0.09, 0.15, 18]} />
      </Instances>
      <Instances glow items={flames.map((p, i) => ({p, s: [1, 1 + Math.sin(frame / 5 + i * 2) * 0.22, 1] as V3, color: C.yellow}))}>
        <coneGeometry args={[0.065, 0.26, 12]} />
      </Instances>
      <GlowPoints points={flames} colors={flameColors} size={0.95} opacity={0.75} />
      {[0, 1, 2, 3].map((k) => (
        <pointLight key={k} position={[Math.sin((k * Math.PI) / 2 + 0.78) * 3.6, 0.7, Math.cos((k * Math.PI) / 2 + 0.78) * 3.6]} color={C.gold} intensity={4} />
      ))}
    </group>
  );
};