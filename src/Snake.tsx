import React from "react";
import {interpolate} from "remotion";
import {C} from "./config";

type Props = {side: -1 | 1; frame: number; rise: number; level: number; blind: boolean; hat: boolean; shades: boolean};

export const Snake: React.FC<Props> = ({side, frame, rise, level, blind, hat, shades}) => {
  if (rise <= 0) return null;
  const wave = Math.sin(frame / 12 + (side > 0 ? Math.PI : 0));
  const bx = 540 + side * 60;
  const by = 1350;
  const hx = interpolate(rise, [0, 1], [bx, 540 + side * 295 + wave * 45]);
  const hy = interpolate(rise, [0, 1], [by, 950 - level * 70 + Math.cos(frame / 15) * 25]);
  const body = `M ${bx} ${by} C ${bx + side * 250} ${by - 120} ${hx - side * 170 + wave * 90} ${hy + 260} ${hx} ${hy + 40}`;
  const color = side < 0 ? C.cobraA : C.cobraB;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={body} fill="none" stroke={C.ink} strokeWidth={82} />
      <path d={body} fill="none" stroke={color} strokeWidth={70} />
      <path d={body} fill="none" stroke={C.belly} strokeWidth={24} strokeDasharray="22 12" />
      <g transform={`translate(${hx} ${hy}) rotate(${wave * 9}) scale(${Math.max(0.35, rise)})`} stroke={C.ink} strokeWidth={6}>
        <path d="M 0 -95 C 140 -100 165 20 45 110 L -45 110 C -165 20 -140 -100 0 -95 Z" fill={color} />
        <path d="M -55 25 Q 0 130 55 25 Z" fill={C.belly} />
        {[-1, 1].map((s) =>
          blind ? (
            <path key={s} d={`M ${s * 44 - 30} -30 q 30 26 60 0`} fill="none" strokeWidth={10} />
          ) : (
            <g key={s}>
              <circle cx={s * 44} cy={-32} r={38} fill={C.white} />
              <circle cx={s * 44 - side * 8} cy={-28} r={18} fill={C.hair} stroke="none" />
              <circle cx={s * 44 - side * 14} cy={-36} r={6} fill={C.white} stroke="none" />
            </g>
          )
        )}
        <path d="M -38 32 Q 0 66 38 32" fill="none" />
        {Math.sin(frame / 9 + side) > 0.5 && <path d="M 0 50 v 34 l -14 18 M 0 84 l 14 18" fill="none" stroke={C.red} strokeWidth={9} />}
        {shades && !blind && <path d="M -90 -50 H -6 V -20 Q -48 8 -90 -20 Z M 6 -50 H 90 V -20 Q 48 8 6 -20 Z M -6 -42 H 6" fill={C.night} />}
        <path d="M 0 118 L -58 88 V 148 Z M 0 118 L 58 88 V 148 Z" fill={C.red} />
        <circle cx={0} cy={118} r={15} fill={C.gold} />
        {hat && (
          <g transform={`rotate(${side * 10})`} fill={C.night}>
            <rect x={-52} y={-190} width={104} height={92} rx={8} />
            <rect x={-82} y={-110} width={164} height={22} rx={11} />
            <path d="M -50 -130 H 50" stroke={C.red} strokeWidth={18} />
          </g>
        )}
      </g>
    </g>
  );
};