import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Round } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { AB, BC, DIST_KNOTS, DIST_PERIOD, distance, LINE_ANGLE, REACH, ZONE_TIME } from './protect.math';
import { warp } from './relay.math';

const FAILS = [{ value: false, label: 'B 차단기 정상' }, { value: true, label: 'B 차단기 고장' }];
/** 선로의 임피던스(Ω) → 가로 자리 */
const X = (z: number) => 48 + z * 12.5;
const Y = 42;
/** R-X 평면: 1 Ω 의 길이와 원점 */
const [U, OX, OY] = [7, 100, 166];

function Drawing({ clock, x, fail }: { clock: Clock; x: number; fail: boolean }) {
  useTime(clock);
  const t = warp(clock.phase, DIST_KNOTS);
  const d = distance(x, t, fail);
  const at = clock.phase * DIST_PERIOD * 50;
  const bars = (from: number, reach: readonly number[], y: number, on: number, name: string) => (
    <g>
      <text x={8} y={y + 16} fontSize="12">{name}</text>
      {reach.map((r, i) => {
        const end = Math.min(24, from + r);
        const yy = y + i * 9;
        return (
          <g key={r}>
            <line x1={X(from)} y1={yy} x2={X(end)} y2={yy} stroke="var(--text)" strokeWidth={on === i + 1 ? 5 : 1.5} />
            <path d={from + r > 24 ? `M${X(end) - 4} ${yy - 3} L${X(end)} ${yy} L${X(end) - 4} ${yy + 3}` : `M${X(end)} ${yy - 4} V${yy + 4}`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
          </g>
        );
      })}
    </g>
  );
  const cb = (z: number, open: boolean, name: string) => (
    <g>
      <rect x={X(z) + 4} y={Y - 8} width={16} height={16} fill={open ? 'var(--surface)' : 'var(--text)'} stroke="var(--text)" strokeWidth={2} />
      <text x={X(z) + 12} y={Y - 32} fontSize="12" textAnchor="middle">{open ? `${name} 열림` : name}</text>
    </g>
  );
  const pt = { x: OX + U * x * Math.cos((LINE_ANGLE * Math.PI) / 180), y: OY - U * x * Math.sin((LINE_ANGLE * Math.PI) / 180) };
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 145" role="img" aria-label="전원에서 모선 A, B, C를 지나는 선로와 두 거리계전기의 3단 구간">
        <path d={`M28 ${Y} H348`} fill="none" stroke="var(--text)" strokeWidth={1.6} />
        {d.flowing && <Flow d={`M28 ${Y} H${X(x)}`} at={at} r={3} />}
        <Round x={18} y={Y} r={11} mark="~" />
        {[[0, 'A'], [AB, 'B'], [AB + BC, 'C']].map(([z, name]) => (
          <g key={name}>
            <line x1={X(z as number)} y1={Y - 12} x2={X(z as number)} y2={Y + 12} stroke="var(--text)" strokeWidth={4} />
            <text x={X(z as number)} y={Y + 37} fontSize="12" textAnchor="middle">{name}</text>
          </g>
        ))}
        {cb(0, d.aOpen, 'A')}
        {cb(AB, d.bOpen, 'B')}
        <path d={`M${X(x) + 5} ${Y - 24} L${X(x) - 5} ${Y - 1} H${X(x) + 3} L${X(x) - 5} ${Y + 22}`} fill="none" stroke="var(--bad)" strokeWidth={2.6} />
        {bars(0, REACH.a, 88, d.zoneA, 'A')}
        {bars(AB, REACH.b, 122, d.zoneB, 'B')}
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 194" role="img" aria-label="계전기 A의 R-X 평면에 그린 세 mho 원과 고장점의 임피던스">
        <line x1={20} y1={OY} x2={220} y2={OY} stroke="var(--muted)" />
        <line x1={OX} y1={8} x2={OX} y2={188} stroke="var(--muted)" />
        <text x={224} y={OY + 4} fontSize="12">R</text>
        <text x={OX - 8} y={16} fontSize="12" textAnchor="end">X</text>
        {REACH.a.map((r, i) => {
          const a = (LINE_ANGLE * Math.PI) / 180;
          return <circle key={r} cx={OX + (U * r * Math.cos(a)) / 2} cy={OY - (U * r * Math.sin(a)) / 2} r={(U * r) / 2} fill="none" stroke="var(--text)" strokeWidth={d.zoneA === i + 1 ? 3 : 1.2} />;
        })}
        <circle cx={pt.x} cy={pt.y} r={5} fill="var(--bad)" />
        <text x={236} y={40} fontSize="12">계전기 A가 본 것</text>
        <text x={236} y={62} fontSize="12">{`Z = V/I = ${x} Ω`}</text>
        <text x={236} y={84} fontSize="12">{d.zoneA ? `${d.zoneA}단 원 안` : '원 밖'}</text>
        {REACH.a.map((r, i) => <text key={r} x={236} y={116 + i * 20} fontSize="12">{`${i + 1}단 지름 ${r} Ω`}</text>)}
      </svg>
    </>
  );
}

function State({ clock, x, fail }: { clock: Clock; x: number; fail: boolean }) {
  useTime(clock);
  const d = distance(x, warp(clock.phase, DIST_KNOTS), fail);
  const zone = (name: string, z: 0 | 1 | 2 | 3) => (z ? `${name}: ${z}단 ${ZONE_TIME[z - 1]}초` : `${name}: 안 봄`);
  return (
    <p className="fig-note" style={{ minHeight: '4.8em' }}>
      {zone('A', d.zoneA)} / {zone('B', d.zoneB)}{fail && d.zoneB ? '(차단기가 안 열림)' : ''}<br />
      <strong>{d.flowing ? '고장 전류가 흐른다. 동작 시간을 기다린다.' : d.bOpen ? 'B가 열어 끊었다. 모선 B까지는 살아 있다.' : 'A가 열어 끊었다. 모선 B도 정전된다.'}</strong>
    </p>
  );
}

/** 거리계전기는 본 임피던스가 작을수록 가까운 고장으로 보고 빨리 끊고, 먼 고장은 시간을 두어 뒤를 받친다 */
export default function DistanceSteps() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(DIST_PERIOD, host);
  const [x, setX] = useState(12.5);
  const [fail, setFail] = useState(false);
  return (
    <FigFrame title="거리계전의 3단 구간" host={host}>
      {() => (
        <>
          <Drawing clock={clock} x={x} fail={fail} />
          <div className="fig-body">
            <State clock={clock} x={x} fail={fail} />
            <TimeBar clock={clock} format={(q) => `${warp(q, DIST_KNOTS).toFixed(2)}초`} />
            <Slider label="고장점" min={1.5} max={19.5} step={1} value={x} onChange={setX} format={(v) => `${v} Ω`} />
            <Seg label="B 차단기" options={FAILS} value={fail} onChange={setFail} />
            <p className="fig-note">고장점은 A에서 잰 값이다. 시간은 실제 값이고 짧은 구간은 천천히 보인다. A-B 사이의 고장은 B가 보지 않는다. A-B와 B-C는 각각 10 Ω이다. 구간 막대와 원은 위에서부터(안쪽부터) 1, 2, 3단이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
