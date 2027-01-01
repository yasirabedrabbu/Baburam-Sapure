import React from "react";
import {random} from "remotion";
import {C} from "./config";

const Flame: React.FC<{x: number; y: number; s: number; frame: number}> = ({x, y, s, frame}) => {
  const f = Math.sin(frame / 5 + x) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M -34 0 Q -44 -50 ${f} -110 Q 44 -50 34 0 Q 0 24 -34 0 Z`} fill={C.red} />
      <path d={`M -19 2 Q -24 -34 ${f * 0.5} -66 Q 24 -34 19 2 Q 0 16 -19 2 Z`} fill={C.yellow} />
    </g>
  );
};

export const Sky: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <rect x={-500} y={-400} width={2080} height={1700} fill={C.sky} />
    {Array.from({length: 60}, (_, i) => (
      <circle key={i} cx={random(`sx${i}`) * 1500 - 200} cy={random(`sy${i}`) * 800} r={2 + random(`sr${i}`) * 3}
        fill={C.white} opacity={0.4 + 0.6 * Math.abs(Math.sin(frame / 30 + i))} />
    ))}
    <circle cx={540} cy={430} r={390} fill={C.moon} opacity={0.14} />
    <circle cx={540} cy={430} r={300} fill={C.moon} />
    <circle cx={440} cy={340} r={50} fill={C.straw} opacity={0.25} />
    <circle cx={650} cy={520} r={70} fill={C.straw} opacity={0.2} />
  </g>
);

export const Village: React.FC<{frame: number}> = ({frame}) => (
  <g stroke={C.ink} strokeWidth={6}>
    {[40, 1050].map((x) => (
      <g key={x} transform={`translate(${x} 1200)`}>
        <path d="M -20 0 Q 14 -350 -4 -700 H 22 Q 46 -350 26 0 Z" fill={C.wood} />
        <g transform={`translate(9 -700) rotate(${Math.sin(frame / 60 + x) * 5})`}>
          {[-170, -120, -70, -20, 30, 80, 135].map((a) => <path key={a} transform={`rotate(${a})`} d="M 0 0 Q 100 -80 250 14 Q 120 -14 0 22 Z" fill={C.darkGreen} />)}
        </g>
      </g>
    ))}
    <rect x={90} y={760} width={330} height={440} fill={C.mud} />
    <path d="M 40 780 L 255 560 L 470 780 Z" fill={C.straw} />
    <rect x={200} y={920} width={115} height={280} fill={C.night} />
    <Flame x={257} y={1195} s={1.5} frame={frame} />
    <rect x={112} y={860} width={70} height={90} fill={C.night} />
    <Flame x={147} y={948} s={0.65} frame={frame} />
    <rect x={720} y={820} width={290} height={380} fill={C.mud} />
    <path d="M 680 840 L 865 650 L 1050 840 Z" fill={C.straw} />
    <rect x={820} y={940} width={90} height={110} fill={C.night} />
    <Flame x={865} y={1046} s={0.8} frame={frame} />
  </g>
);

export const Floor: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <path d="M -500 1190 H 1580 V 2400 H -500 Z" fill={C.wood} />
    <path d="M -500 1190 H 1580" stroke={C.ink} strokeWidth={7} />
    <g transform="translate(540 1420) scale(1 0.34)" fill="none" stroke={C.belly} strokeWidth={10} opacity={0.75}>
      <g transform={`rotate(${frame / 12})`}>
        {[170, 320, 470].map((r) => <circle key={r} r={r} strokeDasharray={r === 320 ? "30 20" : undefined} />)}
        {Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M 320 0 Q 395 -60 470 0 Q 395 60 320 0" />)}
      </g>
    </g>
  </g>
);

export const Hanging: React.FC<{frame: number}> = ({frame}) => (
  <g stroke={C.ink} strokeWidth={6}>
    {[110, 970].map((x, i) => (
      <g key={x} transform={`translate(${x} -40) rotate(${Math.sin(frame / 35 + i * 2) * 7})`}>
        <path d="M 0 0 V 330" fill="none" />
        <circle cy={410} r={130} fill={C.gold} stroke="none" opacity={0.18} />
        <path d="M -45 330 H 45 L 62 380 L 45 470 H -45 L -62 380 Z" fill={C.red} />
        <ellipse cy={400} rx={28} ry={45} fill={C.yellow} />
      </g>
    ))}
    {[120, 960].map((x) => (
      <g key={x}>
        <path d={`M ${x - 60} 1500 Q ${x} 1580 ${x + 60} 1500 Z`} fill={C.mud} />
        <Flame x={x} y={1500} s={0.75} frame={frame} />
      </g>
    ))}
  </g>
);

export const Basket: React.FC<{lid: number}> = ({lid}) => (
  <g stroke={C.ink} strokeWidth={7} strokeLinejoin="round">
    <ellipse cx={540} cy={1325} rx={190} ry={45} fill={C.night} />
    <path d="M 350 1325 Q 540 1390 730 1325 L 690 1480 Q 540 1535 390 1480 Z" fill={C.straw} />
    {[1375, 1420, 1462].map((y) => <path key={y} d={`M 375 ${y} Q 540 ${y + 55} 705 ${y}`} fill="none" stroke={C.wood} strokeDasharray="34 12" strokeWidth={14} />)}
    <g transform={`translate(${540 + lid * 520} ${1315 - Math.sin(lid * Math.PI) * 500 + lid * 200}) rotate(${lid * 420})`}>
      <ellipse rx={195} ry={50} fill={C.straw} />
      <circle cy={-45} r={28} fill={C.wood} />
    </g>
  </g>
);