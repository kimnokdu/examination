import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { powers, shownPowers } from './induction.math';

/** 1차 입력 띠의 폭(px), 위 가장자리, 손실이 빠지는 자리(내려가는 띠의 오른쪽 끝), 내려가는 끝 */
const [W, TOP, D1, DI, GAP, D2, END] = [96, 52, 112, 182, 212, 300, 176];

function Dots({ clock, lines }: { clock: Clock; lines: string[] }) {
  const t = useTime(clock);
  return <>{lines.map((d) => <Flow key={d} d={d} at={24 * t} gap={16} r={1.8} color="var(--text)" opacity={0.75} />)}</>;
}

/** 1차 입력이 손실로 빠지고 남은 2차 입력이 s : 1−s 로 갈라진다 */
export default function PowerFlow() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(2, host);
  const [s, setS] = useState(0.04);
  const p = powers(s);
  const q = shownPowers(s);
  const w = (x: number) => (x / p.P1) * W;
  const [c1, ci, c2, o] = [w(p.Pc1), w(p.Pi), w(p.Pc2), w(p.Po)];
  /** 그 자리에서 본 띠의 아래 가장자리 */
  const [b0, b1, b2] = [TOP + W, TOP + W - c1, TOP + W - c1 - ci];
  const drop = (from: number, right: number, bottom: number, wide: number) => `M${from} ${bottom - wide}H${right}V${END}H${right - wide}V${bottom}H${from}Z`;
  const line = (from: number, right: number, bottom: number, wide: number) => `M${from} ${bottom - wide / 2}H${right - wide / 2}V${END}`;
  const loss = (x: number, name: string, value: number, color: string) => (
    <g fill={color}>
      <text x={x} y={END + 18} fontSize="12" textAnchor="middle">{name}</text>
      <text x={x} y={END + 36} fontSize="12" textAnchor="middle">{`${value.toFixed(2)} kW`}</text>
    </g>
  );
  const head = (x: number, anchor: 'start' | 'middle' | 'end', name: string, value: number, color: string) => (
    <g>
      <text x={x} y={20} fontSize="12" textAnchor={anchor} fill={color}>{svgSub(name)}</text>
      <text x={x} y={38} fontSize="13" textAnchor={anchor} fill={color}>{`${value.toFixed(2)} kW`}</text>
    </g>
  );
  const lines = [line(8, D1, b0, c1), line(D1, DI, b1, ci), line(GAP, D2, b2, c2), ...(o > 0.5 ? [`M8 ${TOP + o / 2}H346`] : [])];
  return (
    <FigFrame title="전력이 나뉘는 흐름(3상)" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 218" role="img" aria-label="1차 입력에서 1차 동손과 철손이 빠진 것이 2차 입력이고, 2차 입력은 2차 동손과 기계적 출력으로 갈라진다">
            <path d={`M8 ${TOP}H${D1}V${b1}H8Z`} fill="var(--flow)" fillOpacity={0.35} />
            <path d={`M${D1} ${TOP}H${DI}V${b2}H${D1}Z`} fill="var(--flow)" fillOpacity={0.35} />
            <path d={`M${DI} ${TOP}H${GAP}V${b2}H${DI}Z`} fill="var(--flow)" fillOpacity={0.35} />
            <path d={`M${GAP} ${TOP}H${D2}V${TOP + o}H${GAP}Z`} fill="var(--flow)" fillOpacity={0.35} />
            {o > 0.1 && <path d={`M${D2} ${TOP}H336V${TOP - 6}L354 ${TOP + o / 2}L336 ${TOP + o + 6}V${TOP + o}H${D2}Z`} fill="var(--force)" fillOpacity={0.55} />}
            <path d={drop(8, D1, b0, c1)} fill="var(--muted)" fillOpacity={0.6} />
            <path d={drop(D1, DI, b1, ci)} fill="var(--ph-c)" fillOpacity={0.8} />
            <path d={drop(GAP, D2, b2, c2)} fill="var(--ph-a)" fillOpacity={0.75} />
            <path d={`M206 ${TOP - 4}V${END}`} stroke="var(--muted)" strokeDasharray="4 4" />
            <text x={212} y={END - 4} fontSize="12" fill="var(--muted)">공극</text>
            <Dots clock={clock} lines={lines} />
            {head(8, 'start', '1차 입력 P_1', q.P1, 'var(--text)')}
            {head(206, 'middle', '2차 입력 P_2', q.P2, 'var(--text)')}
            {head(354, 'end', '기계적 출력 P_o', q.Po, 'var(--force)')}
            {loss(D1 - c1 / 2, '1차 동손', q.Pc1, 'var(--muted)')}
            {loss(DI - ci / 2, '철손', q.Pi, 'var(--ph-c)')}
            {loss(Math.min(322, D2 - c2 / 2), '2차 동손', q.Pc2, 'var(--ph-a)')}
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} format={(x) => `${(x * 2).toFixed(1)}초`} />
            <Slider label="슬립 s" min={0.01} max={1} step={0.01} value={s} onChange={setS} format={(v) => v.toFixed(2)} />
            <p className="fig-note">{htmlSub(`P₂ : P_{c2} : P_o = 1 : ${s.toFixed(2)} : ${(1 - s).toFixed(2)}`)}. 띠의 폭은 그때의 1차 입력에 대한 비다. 등가회로의 모형으로 셈했고 점의 빠르기는 뜻이 없다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
