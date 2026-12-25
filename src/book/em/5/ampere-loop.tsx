import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { around, sums, WALKS, type Walk } from './ampere.math';

const NAMES = [{ value: 'circle', label: '둥근 길' }, { value: 'crooked', label: '꺾인 길' }, { value: 'outside', label: '전류를 비켜 간 길' }] as const;
const [CX, CY, U] = [142, 92, 62];
const I = 10;
const SUMS = { circle: sums(I, WALKS.circle), crooked: sums(I, WALKS.crooked), outside: sums(I, WALKS.outside) };
const s = makeScale({ x0: 40, x1: 340, y0: 24, y1: 96 }, [0, 100], [-2, 10]);
const px = ([x, y]: [number, number]): [number, number] => [CX + x * U, CY - y * U];
const draw = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${px(q).map((v) => v.toFixed(1)).join(' ')}`).join('');
const fix = (v: number) => (Math.abs(v) < 0.05 ? '0' : v.toFixed(1).replace('-', '−'));

/** 어떤 길로 돌아도 H·dl 의 합은 길 안을 지나는 전류이고, 전류를 감싸지 않으면 더한 만큼 다시 빠져 0 이 된다 */
export default function AmpereLoop() {
  const [walk, setWalk] = useState<Walk>('circle');
  const [q, setQ] = useState(30);
  const path = WALKS[walk];
  const k = Math.round((q / 100) * (path.length - 1));
  const [x, y] = px(path[k]);
  const h = around(I, path[k]);
  const next = path[Math.min(path.length - 1, k + 1)];
  const prev = path[next === path[k] ? k - 1 : k];
  const step = Math.hypot(next[0] - prev[0], next[1] - prev[1]);
  const [dx, dy] = [(next[0] - prev[0]) / step, (next[1] - prev[1]) / step];
  const sum = SUMS[walk][k];
  return (
    <FigFrame title="닫힌 길을 한 바퀴 돌며 더하기">
      {() => (
        <div className="fig-body">
          <Seg label="길" options={NAMES} value={walk} onChange={setWalk} />
          <svg className="viz-svg" viewBox="0 0 360 178" role="img" aria-label="앞으로 나오는 전류와 닫힌 길, 길 위의 한 점에서의 자계와 가는 방향">
            <path d={`${draw(path)}Z`} fill="var(--ph-c)" fillOpacity={0.07} stroke="var(--ph-c)" strokeWidth={1.4} strokeDasharray="4 3" />
            {k > 0 && <path d={draw(path.slice(0, k + 1))} fill="none" stroke="var(--ph-c)" strokeWidth={3.6} />}
            <circle cx={CX} cy={CY} r={9} fill="var(--surface)" stroke="var(--flow)" strokeWidth={2} />
            <circle cx={CX} cy={CY} r={3.2} fill="var(--flow)" />
            <text x={CX} y={CY + 26} fontSize="12" textAnchor="middle" fill="var(--flow)">10 A</text>
            <Arrow x1={x} y1={y} x2={x + dx * 24} y2={y - dy * 24} color="var(--ph-c)" width={1.8} head={8} />
            <Arrow x1={x} y1={y} x2={x + h[0] * 22} y2={y - h[1] * 22} color="var(--ph-b)" width={3.4} head={10} />
            <circle cx={x} cy={y} r={4} fill="var(--text)" />
          </svg>
          <p className="legend-row"><span style={{ color: 'var(--ph-b)' }}>■ 굵은 화살표: 자계 H</span> <span style={{ color: 'var(--ph-c)' }}>■ 가는 화살표: 가는 쪽</span></p>
          <svg className="viz-svg" viewBox="0 0 360 130" role="img" aria-label="간 길에 따라 쌓인 합">
            <Axes s={s} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 5, 10]} yLabel="지금까지 더한 값 [AT]" xLabel="간 길 [%]" />
            <path d={`M${s.x(0)} ${s.y(0)}H${s.x(100)}`} stroke="var(--muted)" strokeWidth={1} fill="none" />
            <path d={SUMS[walk].slice(0, k + 1).map((v, i) => `${i ? 'L' : 'M'}${s.x((100 * i) / (path.length - 1)).toFixed(1)} ${s.y(v).toFixed(1)}`).join('')} fill="none" stroke="var(--ph-c)" strokeWidth={2.6} />
            <circle cx={s.x(q)} cy={s.y(sum)} r={4.5} fill="var(--ph-c)" />
          </svg>
          <Slider label="간 길" min={0} max={100} step={5} value={q} onChange={setQ} format={(v) => `${v}%`} />
          <p className="fig-note">지금까지 더한 값은 <strong>{fix(sum)} AT</strong>다. {q === 100
            ? walk === 'outside' ? '더한 만큼 다시 빠져 0이 되었다. 길 안에 전류가 없다.' : '한 바퀴를 돌면 길 안의 전류와 꼭 같다.'
            : walk === 'circle' ? '자계가 늘 가는 쪽과 나란해 합이 고르게 는다.' : walk === 'crooked' ? '비스듬하면 가는 쪽의 몫만 더한다.' : '가는 쪽과 90° 넘게 벌어지면 합이 줄어든다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}
