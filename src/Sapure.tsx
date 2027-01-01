import React from "react";
import {C} from "./config";

type Props = {frame: number; open: number; round: number; eyes: number; shades: boolean; stick: boolean; flute: boolean};

export const Sapure: React.FC<Props> = ({frame, open, round, eyes, shades, stick, flute}) => {
  const sway = Math.sin(frame / 19);
  const swing = stick ? Math.sin(frame / 8) * 55 : 0;
  const arm = (d: string) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={C.ink} strokeWidth={58} />
      <path d={d} stroke={C.gold} strokeWidth={46} />
    </g>
  );
  const handY = -520 + sway * 40;
  const mouthW = 42 - round * 20;
  return (
    <g transform={`translate(540 1300) rotate(${sway * 2.5})`} stroke={C.ink} strokeWidth={6} strokeLinejoin="round">
      <path d="M -150 -320 Q -260 -60 -120 0 L -30 -10 L 0 -170 L 30 -10 L 120 0 Q 260 -60 150 -320 Z" fill={C.white} />
      <path d="M -140 -600 Q -185 -450 -155 -300 L 155 -300 Q 185 -450 140 -600 Q 0 -660 -140 -600 Z" fill={C.gold} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 140} -600 Q ${s * 185} -450 ${s * 155} -300 L ${s * 40} -300 L ${s * 55} -620 Z`} fill={C.red} />
          {[-520, -450, -380].map((y) => <circle key={y} cx={s * 80} cy={y} r={10} fill={C.yellow} />)}
        </g>
      ))}
      <path d="M -165 -330 H 165 L 155 -285 H -155 Z" fill={C.teal} />

      {arm(`M -130 -575 L -250 -470 L -215 ${handY}`)}
      <circle cx={-215} cy={handY} r={38} fill={C.skin} />
      {flute ? arm("M 130 -575 L 235 -460 L 95 -500") : arm(`M 130 -575 L 245 -500 L 250 -600`)}
      {stick && (
        <g transform={`translate(250 -600) rotate(${swing})`}>
          <path d="M 0 120 L 0 -360" stroke={C.ink} strokeWidth={34} strokeLinecap="round" />
          <path d="M 0 120 L 0 -360" stroke={C.wood} strokeWidth={22} strokeLinecap="round" />
        </g>
      )}

      <g transform={`translate(0 ${-780 + Math.sin(frame / 10) * 5}) rotate(${sway * -4})`}>
        {[-1, 1].map((s) => (
          <g key={s}>
            <ellipse cx={s * 142} cy={15} rx={30} ry={42} fill={C.skin} />
            <circle cx={s * 150} cy={58} r={16} fill="none" stroke={C.gold} />
          </g>
        ))}
        <path d="M -140 -50 C -145 110 -80 170 0 175 C 80 170 145 110 140 -50 C 130 -170 -130 -170 -140 -50 Z" fill={C.skin} />
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 58} -12)`}>
            <ellipse rx={34} ry={Math.max(3, 27 * eyes)} fill={C.white} />
            {eyes > 0.25 && <circle cx={sway * 8} r={14} fill={C.hair} stroke="none" />}
            <path d={`M -38 ${-46 - open * 14} Q 0 ${-70 - open * 14} 38 ${-46 - open * 14}`} fill="none" stroke={C.hair} strokeWidth={17} strokeLinecap="round" />
          </g>
        ))}
        <path d="M -8 -20 Q -36 58 0 62 Q 36 58 12 30" fill="none" stroke={C.shade} strokeWidth={8} strokeLinecap="round" />
        <ellipse cx={0} cy={122} rx={mouthW} ry={4 + open * 44} fill={C.mouth} />
        {open > 0.3 && <ellipse cx={0} cy={122 + open * 28} rx={mouthW * 0.6} ry={open * 14} fill={C.tongue} stroke="none" />}
        <path d="M 0 80 C -40 60 -95 75 -135 110 C -165 130 -185 95 -170 70 C -200 150 -95 150 -50 112 Q -20 95 0 100 Q 20 95 50 112 C 95 150 200 150 170 70 C 185 95 165 130 135 110 C 95 75 40 60 0 80 Z" fill={C.hair} />
        {shades && (
          <g fill={C.night}>
            <rect x={-108} y={-44} width={94} height={60} rx={22} /><rect x={14} y={-44} width={94} height={60} rx={22} />
            <path d="M -14 -24 H 14" /><path d="M -88 -30 l 30 0 M 34 -30 l 30 0" stroke={C.cyan} />
          </g>
        )}
        <path d="M -160 -68 C -200 -250 200 -250 160 -68 Q 0 -140 -160 -68 Z" fill={C.red} />
        <path d="M -165 -110 Q 0 -215 150 -185 M -140 -160 Q 0 -245 110 -215" fill="none" stroke={C.gold} strokeWidth={16} />
        <circle cx={0} cy={-135} r={24} fill={C.teal} />
        <path d="M 0 -158 C -20 -240 50 -270 55 -225 C 30 -235 12 -205 0 -158 Z" fill={C.cyan} />
      </g>

      {flute && (
        <g>
          <path d="M 0 -655 L 120 -490" stroke={C.ink} strokeWidth={32} strokeLinecap="round" />
          <path d="M 0 -655 L 120 -490" stroke={C.wood} strokeWidth={20} strokeLinecap="round" />
          <ellipse cx={65} cy={-565} rx={36} ry={44} fill={C.straw} />
          <circle cx={95} cy={-500} r={36} fill={C.skin} />
        </g>
      )}
    </g>
  );
};