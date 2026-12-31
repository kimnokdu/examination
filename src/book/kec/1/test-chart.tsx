import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { floorEdge, testVoltage, type Grounding, type Target } from './insulation.math';

interface Case { label: string; name: string; target: Target; g: Grounding }
interface Range { label: string; from: number; to: number; step: number; start: number; unit: 'V' | 'kV'; top: number; xTicks: number[]; yTicks: number[]; cases: Case[] }
const RANGES: Range[] = [
  {
    label: '500 V 근처', from: 100, to: 1000, step: 10, start: 220, unit: 'V', top: 1600, xTicks: [100, 333, 500, 1000], yTicks: [0, 500, 1000, 1500],
    cases: [
      { label: '회전기', name: '발전기·전동기', target: 'machine', g: 'none' },
      { label: '변압기', name: '변압기 권선', target: 'transformer', g: 'none' },
      { label: '모듈DC', name: '모듈(직류 시험)', target: 'cellDC', g: 'none' },
      { label: '모듈AC', name: '모듈(교류 시험)', target: 'cellAC', g: 'none' },
    ],
  },
  {
    label: '7 kV 근처', from: 5000, to: 12000, step: 100, start: 8000, unit: 'kV', top: 16000, xTicks: [5000, 7000, 8400, 12000], yTicks: [0, 5000, 10500, 15000],
    cases: [
      { label: '전로', name: '고압·특고압 전로', target: 'line', g: 'none' },
      { label: '다중접지 전로', name: '25 kV 이하 다중접지식 전로', target: 'line', g: 'multi' },
      { label: '회전기', name: '발전기·전동기', target: 'machine', g: 'none' },
    ],
  },
  {
    label: '60 kV 근처', from: 40000, to: 100000, step: 1000, start: 66000, unit: 'kV', top: 130000, xTicks: [40000, 60000, 80000, 100000], yTicks: [0, 50000, 75000, 125000],
    cases: [
      { label: '비접지', name: '중성점 비접지식 전로', target: 'line', g: 'none' },
      { label: '접지식', name: '중성점 접지식 전로', target: 'line', g: 'grounded' },
      { label: '직접접지', name: '중성점 직접접지식 전로', target: 'line', g: 'direct' },
    ],
  },
];

const BOX = { x0: 46, x1: 344, y0: 22, y1: 196 };

/** 최대사용전압을 옮기면 어느 배수가 걸리고, 어디에서 최저 시험전압이 대신하는지 알게 된다 */
export default function TestChart() {
  const [ri, setRange] = useState(1);
  const [ci, setCase] = useState(0);
  const [v, setV] = useState(RANGES[1].start);
  const range = RANGES[ri];
  const cur = range.cases[ci];
  const s = makeScale(BOX, [range.from, range.to], [0, range.top]);
  const kv = range.unit === 'kV';
  const show = (x: number) => (kv ? `${Number((x / 1000).toFixed(3))}` : `${Number(x.toFixed(1))}`);
  const volts = (x: number) => `${show(x)} ${range.unit}`;
  const at = (x: number) => testVoltage(cur.target, x, cur.g);
  const t = at(v);
  // 전로의 표는 고압부터다. 7 kV 이하에서는 고압 전로라고 부른다
  const name = cur.target === 'line' && v <= 7000 ? '7 kV 이하의 고압 전로' : cur.name;

  // 배수가 바뀌는 곳에서는 선을 끊는다. 그래야 뛰는 자리가 비스듬한 선으로 보이지 않는다
  let line = '';
  let free = '';
  let shade: [number, number] | null = null;
  let prev = '';
  const n = 600;
  for (let i = 0; i <= n; i++) {
    const x = range.from + ((range.to - range.from) * i) / n;
    const now = at(x);
    const key = `${now.k}/${now.floor}`;
    const [px, py] = [s.x(x).toFixed(1), s.y(now.value).toFixed(1)];
    line += `${key === prev ? 'L' : 'M'}${px} ${py} `;
    if (now.byFloor) {
      free += `${shade && key === prev && free ? 'L' : 'M'}${px} ${s.y(now.k * x).toFixed(1)} `;
      shade = shade ? [shade[0], x] : [x, x];
    }
    prev = key;
  }
  const edge = floorEdge(t.k, t.floor);
  const pick = (i: number) => { setRange(i); setCase(0); setV(RANGES[i].start); };
  return (
    <FigFrame title="시험전압 고르기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="최대사용전압에 따른 절연내력 시험전압 그래프">
            {shade && <rect x={s.x(shade[0])} y={BOX.y0} width={Math.max(0, s.x(shade[1]) - s.x(shade[0]))} height={BOX.y1 - BOX.y0} fill="var(--accent)" opacity={0.1} />}
            <Axes s={s} xTicks={range.xTicks} yTicks={range.yTicks} fmtX={show} fmtY={show} xLabel={`최대사용전압 [${range.unit}]`} yLabel={`시험전압 [${range.unit}]`} />
            <path d={s.path((x) => x)} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="2 4" />
            {free && <path d={free.trim()} fill="none" stroke="var(--accent)" strokeWidth={1.6} strokeDasharray="6 4" />}
            <path d={line.trim()} fill="none" stroke="var(--accent)" strokeWidth={2.8} />
            <line x1={s.x(v)} y1={s.y(t.value)} x2={s.x(v)} y2={BOX.y1} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={s.x(v)} cy={s.y(t.value)} r={5} fill="var(--text)" />
          </svg>
          <p className="legend-row">굵은 선이 시험전압, 점점이 선은 1배, 긴 점선은 곱한 값, 색칠한 구간은 최저값이 걸리는 곳</p>
          <Seg label="전압 구간" options={RANGES.map((r, i) => ({ value: i, label: r.label }))} value={ri} onChange={pick} />
          <Seg label="대상" options={range.cases.map((c, i) => ({ value: i, label: c.label }))} value={ci} onChange={setCase} />
          <Slider label="최대사용전압" min={range.from} max={range.to} step={range.step} value={v} onChange={setV} format={volts} />
          <p className="fig-note" style={{ minHeight: '5em' }}>
            <strong>{`${show(v)} × ${t.k} = ${show(t.k * v)} ${range.unit} → 시험전압 ${volts(t.value)}`}</strong>
            <br />
            {edge === null ? `${name}: 이 줄에는 최저값이 없다.` : t.byFloor ? `${name}: 곱한 값이 최저 ${volts(t.floor)} 보다 작다.` : `${name}: 최저 ${volts(t.floor)} 이상이다.`}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
