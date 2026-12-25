import { useState } from 'react';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { Ground, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { coefficients, experiment, type Layout, type Probe } from './coefficient-read.math';
import type { Matrix } from './two-conductor.math';

const LAYOUTS = [{ value: 'apart', label: '나란한 두 구' }, { value: 'nested', label: '껍질 속의 구' }] as const;
const PROBES = [{ value: 'Q1', label: 'Q_1' }, { value: 'Q2', label: 'Q_2' }, { value: 'V1', label: 'V_1' }, { value: 'V2', label: 'V_2' }] as const;
const fix = (v: number) => (Math.abs(v) < 0.05 ? '0' : minus(Number(v.toFixed(1))));
const tone = (v: number) => (Math.abs(v) < 1e-14 ? 'var(--muted)' : v > 0 ? 'var(--pole-n)' : 'var(--pole-s)');
const Line = ({ x, y, anchor = 'middle', children, color = 'currentColor', size = 12 }: { x: number; y: number; anchor?: 'start' | 'middle' | 'end'; children: string; color?: string; size?: number }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color}>{svgSub(children)}</text>
);

/** 2×2 계수표. 지금 실험이 읽어 주는 세로줄을 칠한다 */
function Table({ x, title, name, m, show, column }: { x: number; title: string; name: string; m: Matrix; show: (v: number) => string; column: 0 | 1 | null }) {
  return (
    <g>
      <Line x={x + 80} y={198}>{title}</Line>
      {column !== null && <rect x={x + column * 80 + 2} y={208} width={76} height={76} rx={6} fill="var(--accent)" fillOpacity={0.14} stroke="var(--accent)" />}
      {[0, 1].map((i) => [0, 1].map((j) => (
        <g key={`${i}${j}`}>
          <Line x={x + j * 80 + 40} y={223 + i * 38} color="var(--muted)">{`${name}_{${i + 1}${j + 1}}`}</Line>
          <Line x={x + j * 80 + 40} y={240 + i * 38} size={13}>{show(m[i][j])}</Line>
        </g>
      )))}
    </g>
  );
}

/** 도체 하나에만 값을 주는 실험 한 번이 계수표의 세로줄 하나를 읽어 준다 */
export default function CoefficientRead() {
  const [layout, setLayout] = useState<Layout>('apart');
  const [probe, setProbe] = useState<Probe>('Q1');
  const { P, q } = coefficients(layout);
  const { Q, V, column } = experiment(layout, probe);
  const volt = probe.startsWith('V');
  const earthed = volt ? (column === 0 ? 1 : 0) : null;
  const charge = (i: number) => (volt ? `${fix(Q[i] * 1e12)} pC` : `${fix(Q[i] * 1e9)} nC`);
  const metal = { fill: 'var(--m-copper)', fillOpacity: 0.2, stroke: 'var(--m-copper)', strokeWidth: 2.5 };
  const values = (i: number, x: number, y: number, anchor: 'start' | 'middle' | 'end') => (
    <g>
      <Line x={x} y={y} anchor={anchor} color={tone(Q[i])} size={13}>{`Q_${i + 1} = ${charge(i)}`}</Line>
      <Line x={x} y={y + 18} anchor={anchor} size={13}>{`V_${i + 1} = ${fix(V[i])} V`}</Line>
      {earthed === i && <Line x={x} y={y + 36} anchor={anchor} color="var(--muted)">접지</Line>}
    </g>
  );
  return (
    <FigFrame title="실험으로 계수 읽기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 290" role="img" aria-label="도체 둘의 전하와 전위, 그리고 전위계수표와 용량계수표">
            {layout === 'apart' ? (
              <>
                <circle cx={105} cy={64} r={45} {...metal} />
                <circle cx={255} cy={64} r={30} {...metal} />
                <Line x={105} y={69} size={15}>①</Line>
                <Line x={255} y={69} size={15}>②</Line>
                {values(0, 105, 132, 'middle')}
                {values(1, 255, 132, 'middle')}
                {earthed === 0 && <><Wire pts={[[60, 64], [30, 64], [30, 118]]} /><Ground x={30} y={118} /></>}
                {earthed === 1 && <><Wire pts={[[285, 64], [330, 64], [330, 118]]} /><Ground x={330} y={118} /></>}
              </>
            ) : (
              <>
                <circle cx={180} cy={88} r={72} {...metal} />
                <circle cx={180} cy={88} r={48} fill="var(--surface)" stroke="var(--m-copper)" strokeWidth={2.5} />
                <circle cx={180} cy={88} r={24} {...metal} />
                <Line x={180} y={93} size={15}>①</Line>
                <Line x={180} y={32} size={14}>②</Line>
                {values(0, 12, 62, 'start')}
                {values(1, 348, 62, 'end')}
                {earthed === 0 && <><Wire pts={[[156, 88], [92, 114], [60, 114], [60, 130]]} /><Ground x={60} y={130} /></>}
                {earthed === 1 && <><Wire pts={[[252, 88], [262, 114], [300, 114], [300, 130]]} /><Ground x={300} y={130} /></>}
              </>
            )}
            <Table x={14} title="전위계수 [10¹⁰ /F]" name="P" m={P} show={(v) => minus((v * 1e-10).toFixed(2))} column={volt ? null : column} />
            <Table x={186} title="용량·유도계수 [pF]" name="q" m={q} show={(v) => fix(v * 1e12)} column={volt ? column : null} />
          </svg>
          <Seg label="도체의 배치" options={LAYOUTS} value={layout} onChange={setLayout} />
          <Seg label="실험" options={PROBES} value={probe} onChange={setProbe} />
          <p className="fig-note">{volt
            ? `${column + 1}번에 1 V를 걸고 ${2 - column}번을 접지했다. 두 도체의 전하를 pC로 읽은 값이 q의 ${column + 1}번째 세로줄이다. 이때 접지한 도체의 전하는 0이 아니다.${layout === 'nested' && column === 1 ? ' 안쪽 구의 접지선은 껍질의 작은 구멍으로 뺐다고 본다.' : ''}`
            : `${column + 1}번에만 1 nC를 주었다. 두 전위를 V로 읽어 1 nC로 나눈 값이 P의 ${column + 1}번째 세로줄이다. 표의 단위가 10¹⁰ /F라서 표의 값은 전위의 10분의 1이다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}
