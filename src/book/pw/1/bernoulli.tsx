import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { HEAD, heads, pipeHeight } from './hydro.math';

const BASE = 196;
const M = 2.05; // 1 m 의 화면 높이
const Y = (h: number) => BASE - h * M;
const X = (s: number) => 62 + s * 188;
const WATER = 'var(--pole-s)';
const PIPE = Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 40).toFixed(1)} ${Y(pipeHeight(i / 40)).toFixed(1)}`).join(' ');
const PARTS = [['z', '위치수두', 'var(--ph-b)'], ['p', '압력수두', 'var(--ph-a)'], ['v', '속도수두', 'var(--ph-c)']] as const;

/** 관을 따라 내려가도 세 수두의 합은 그대로이고, 서로 모습만 바꾼다 */
export default function Bernoulli() {
  const [s, setS] = useState(0.5);
  const [open, setOpen] = useState(true);
  const h = heads(s, open);
  const z = Math.round(h.z);
  const v = Math.round(h.v);
  const shown = { z, v, p: HEAD - z - v };
  let base = 0;
  return (
    <FigFrame title="베르누이의 정리: 세 수두의 합">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 214" role="img" aria-label="저수지에서 노즐까지 내려가는 수압관과, 고른 자리의 위치수두, 압력수두, 속도수두를 쌓은 막대">
            <path d={`M10 ${Y(HEAD)} H${X(0)} V${Y(pipeHeight(0) - 5)} H10 Z`} fill={WATER} opacity={0.5} />
            <path d={`M8 ${Y(HEAD) - 6} V${Y(pipeHeight(0) - 5)} H${X(0)}`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
            <text x={34} y={Y(HEAD) + 17} fontSize="12" textAnchor="middle">저수지</text>
            <path d={`M10 ${Y(HEAD)} H348`} stroke="var(--muted)" strokeWidth={1} strokeDasharray="5 4" fill="none" />
            <text x={100} y={Y(HEAD) - 7} fontSize="12">수면 높이 {HEAD} m</text>
            <path d={`M10 ${BASE} H348`} stroke="var(--muted)" strokeWidth={1} fill="none" />
            <text x={62} y={BASE + 15} fontSize="12" fill="var(--muted)">기준면 0 m</text>
            <path d={PIPE} fill="none" stroke={WATER} strokeWidth={13} strokeLinejoin="round" />
            {/* 노즐: 끝에서 지름이 0.4배 */}
            <path d={`M${X(1)} ${BASE - 6.5} L${X(1) + 14} ${BASE - 2.6} V${BASE + 2.6} L${X(1)} ${BASE + 6.5} Z`} fill={open ? WATER : 'var(--m-steel)'} />
            {open && <path d={`M${X(1) + 14} ${BASE} Q${X(1) + 30} ${BASE} ${X(1) + 40} ${BASE + 9}`} stroke={WATER} strokeWidth={5} fill="none" />}
            <text x={X(1) + 8} y={BASE - 12} fontSize="12" textAnchor="middle">노즐</text>
            <circle cx={s >= 1 ? X(1) + 14 : X(s)} cy={Y(h.z)} r={7} fill="none" stroke="var(--text)" strokeWidth={3} />
            {PARTS.map(([key, , color]) => {
              const from = base;
              base += shown[key];
              return <rect key={key} x={310} y={Y(base)} width={26} height={(base - from) * M} fill={color} stroke="none" />;
            })}
          </svg>
          <p className="legend-row">
            {PARTS.map(([key, name, color]) => <span key={key}><i style={{ background: color }} />{name} <output>{shown[key]} m</output></span>)}
            <span>속도 <output>{h.speed.toFixed(1)} m/s</output></span>
          </p>
          <Slider label="보는 자리" min={0} max={1} step={0.05} value={s} onChange={setS} format={(x) => (x >= 1 ? '노즐 끝' : x === 0 ? '취수구' : `${Math.round(x * 100)}%`)} />
          <Seg label="노즐" options={[{ value: true, label: '노즐을 연다' }, { value: false, label: '노즐을 막는다' }]} value={open} onChange={setOpen} />
          <p className="fig-note">동그라미가 보는 자리다. 관 벽의 마찰은 없다고 보았다. 노즐의 지름은 관의 0.4배이고, 압력수두는 대기압을 0으로 잰 값이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
