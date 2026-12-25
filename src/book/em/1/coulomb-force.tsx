import { useState } from 'react';
import { BarArrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { force } from './coulomb-force.math';

const Q1 = 2;
/** 1 m 와 힘 1 N 의 픽셀. 가장 큰 힘 0.072 N 이 80 픽셀 */
const [MX, FN] = [80, 80 / 0.072];
const s = makeScale({ x0: 44, x1: 340, y0: 152, y1: 248 }, [1, 3], [0, 0.08]);

const num = (v: number) => minus(String(Number(v.toPrecision(2))));
const fill = (q: number) => (q > 0 ? 'var(--pole-n)' : q < 0 ? 'var(--pole-s)' : 'var(--muted)');

function Ball({ x, q, name }: { x: number; q: number; name: string }) {
  return (
    <g textAnchor="middle">
      <circle cx={x} cy={62} r={13} fill={fill(q)} />
      <text className="on-fill" x={x} y={67} fontSize="15" fontWeight={700} fill="#fff">{q > 0 ? '+' : q < 0 ? '−' : '0'}</text>
      <text x={x} y={92} fontSize="13" fill="var(--text)">{svgSub(name)}</text>
    </g>
  );
}

/** 두 힘은 크기가 같고 방향이 반대다. 거리가 두 배면 힘은 4분의 1이 된다 */
export default function CoulombForce() {
  const [q2, setQ2] = useState(4);
  const [r, setR] = useState(1.5);
  const f = force(Q1, q2, r);
  const size = Math.abs(f);
  const [a, b] = [180 - (MX * r) / 2, 180 + (MX * r) / 2];
  const len = f * FN;
  return (
    <FigFrame title="두 전하의 거리와 힘">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 282" role="img" aria-label="두 점전하에 작용하는 힘 화살표와 거리에 따른 힘의 그래프">
            {f !== 0 && <BarArrow x1={a} x2={a - len} y={30} color="var(--force)" width={3} head={10} />}
            {f !== 0 && <BarArrow x1={b} x2={b + len} y={118} color="var(--force)" width={3} head={10} />}
            <path d={`M${a} 36V46M${b} 78V112`} stroke="var(--line)" strokeWidth={1.2} />
            <path d={`M${a + 16} 62H${b - 16}`} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
            <text x={180} y={52} fontSize="13" textAnchor="middle" fill="var(--text)">r = {r.toFixed(1)} m</text>
            <Ball x={a} q={Q1} name="Q_1" />
            <Ball x={b} q={q2} name="Q_2" />
            <Axes s={s} xTicks={[1, 1.5, 2, 2.5, 3]} yTicks={[0, 0.02, 0.04, 0.06, 0.08]} xLabel="거리 r [m]" yLabel="힘의 크기 [N]" />
            <path d={s.path((x) => Math.abs(force(Q1, q2, x)))} fill="none" stroke="var(--force)" strokeWidth={2.4} />
            <circle cx={s.x(r)} cy={s.y(size)} r={5} fill="var(--force)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <p className="fig-note" style={{ minHeight: '3.2em' }}>
            {f === 0 ? <>한쪽 전하가 0이면 <strong>힘이 없다.</strong></>
              : <>두 전하가 받는 힘은 똑같이 <strong>{num(size)} N</strong>이고 서로 {f > 0 ? <strong>밀어낸다</strong> : <strong>당긴다</strong>}. 화살표 길이는 힘에 비례한다.</>}
          </p>
          <Slider label="거리 r" min={1} max={3} step={0.1} value={r} onChange={setR} format={(v) => `${v.toFixed(1)} m`} />
          <Slider label="Q_2 [μC]" min={-4} max={4} step={1} value={q2} onChange={setQ2} format={(v) => `${v > 0 ? '+' : ''}${minus(v)}`} />
          <p className="legend-row">왼쪽 전하는 +2 μC로 두었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
