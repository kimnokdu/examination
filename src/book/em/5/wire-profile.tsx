import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { HOLE, profile, SHELL, through, type Body } from './ampere.math';

const NAMES = [{ value: 'solid', label: '속이 찬' }, { value: 'hollow', label: '속이 빈' }, { value: 'coax', label: '동축 케이블' }] as const;
const [CX, CY] = [110, 106];
/** 반지름 a 의 픽셀. 도는 길이 커지면 단면을 함께 줄여 그림 안에 둔다 */
const unit = (body: Body, x: number) => Math.min(58, 96 / Math.max(x, body === 'coax' ? SHELL[1] : 1));
const LEN = 34; // 겉면의 자계 화살표
const s = makeScale({ x0: 40, x1: 340, y0: 24, y1: 90 }, [0, 3], [0, 1]);
/** 고리 모양 자리에 고르게 놓은 점 */
const spots = (from: number, to: number, gap: number) => {
  const out: [number, number][] = [];
  for (let r = from + gap / 2; r < to; r += gap) { const n = Math.max(1, Math.round((2 * Math.PI * r) / gap)); for (let i = 0; i < n; i++) out.push([r * Math.cos((i * 2 * Math.PI) / n), r * Math.sin((i * 2 * Math.PI) / n)]); }
  return out;
};
const CORE = { solid: spots(0, 1, 0.33), hollow: spots(HOLE, 1, 0.4), coax: spots(0, 1, 0.33) };
const BACK = spots(...SHELL, 0.4).filter((_, i) => i % 2 === 0);

function note(body: Body, x: number): string {
  if (body === 'hollow' && x <= HOLE) return '빈 곳을 도는 길은 전류를 하나도 감싸지 않는다. 자계가 0이다.';
  if (body === 'hollow' && x < 1) return '감싼 전류가 길보다 빨리 늘어난다. 자계는 0에서 떠나 겉면까지 커진다.';
  if (x === 0) return '축에서는 도는 길이 한 점이 된다. 자계가 0이다.';
  if (x < 1) return '감싼 전류는 r²에, 길은 r에 비례한다. 나누면 자계는 r에 비례한다.';
  if (body === 'coax' && x >= SHELL[1]) return '나가는 전류와 돌아오는 전류를 함께 감싸 합이 0이다. 케이블 밖에는 자계가 없다.';
  if (body === 'coax' && x > SHELL[0]) return '돌아오는 전류를 감싸기 시작해 합이 줄고, 자계가 빠르게 0으로 간다.';
  return '전류를 모두 감쌌다. 길만 길어지므로 자계는 거리에 반비례한다. 가운데에 가는 도선 하나가 있는 것과 같다.';
}

/** 도는 길이 감싼 전류만큼만 자계가 생기므로 도체 속에서는 늘고, 겉면에서 가장 크고, 밖에서는 준다 */
export default function WireProfile() {
  const [body, setBody] = useState<Body>('solid');
  const [x, setX] = useState(0.6);
  const h = profile(body, x);
  const enc = through(body, x);
  const U = unit(body, x);
  return (
    <FigFrame title="도체 안팎의 자계">
      {() => (
        <div className="fig-body">
          <Seg label="도체" options={NAMES} value={body} onChange={setBody} />
          <svg className="viz-svg" viewBox="0 0 360 212" role="img" aria-label="전류가 흐르는 도체의 단면과 그 둘레를 도는 길, 길 위의 자계">
            <circle cx={CX} cy={CY} r={U} fill="var(--m-copper)" fillOpacity={0.3} stroke="var(--m-copper)" strokeWidth={1.2} />
            {body === 'hollow' && <circle cx={CX} cy={CY} r={HOLE * U} fill="var(--surface)" stroke="var(--m-copper)" strokeWidth={1.2} />}
            {body === 'coax' && <circle cx={CX} cy={CY} r={((SHELL[0] + SHELL[1]) / 2) * U} fill="none" stroke="var(--m-copper)" strokeOpacity={0.3} strokeWidth={(SHELL[1] - SHELL[0]) * U} />}
            {CORE[body].map(([a, b], i) => <circle key={i} cx={CX + a * U} cy={CY - b * U} r={2} fill="var(--flow)" />)}
            {body === 'coax' && BACK.map(([a, b], i) => { const [u, v] = [CX + a * U, CY - b * U]; return <path key={i} d={`M${u - 3} ${v - 3}L${u + 3} ${v + 3}M${u - 3} ${v + 3}L${u + 3} ${v - 3}`} stroke="var(--flow)" strokeWidth={1.5} fill="none" />; })}
            {x > 0 && <circle cx={CX} cy={CY} r={x * U} fill="none" stroke="var(--ph-c)" strokeWidth={2} strokeDasharray="5 4" />}
            {h > 0.02 && [20, 110, 200, 290].map((d) => {
              const f = (d * Math.PI) / 180;
              const [u, v] = [CX + x * U * Math.cos(f), CY - x * U * Math.sin(f)];
              return <Arrow key={d} x1={u} y1={v} x2={u - LEN * h * Math.sin(f)} y2={v - LEN * h * Math.cos(f)} color="var(--ph-b)" width={2.8} head={9} />;
            })}
            <g fontSize="12">
              <text x={226} y={24} fill="var(--flow)">점: 앞으로 흐름</text>
              {body === 'coax' && <text x={226} y={42} fill="var(--flow)">×: 뒤로 돌아옴</text>}
              <text x={226} y={66} fill="var(--ph-c)">점선: 도는 길</text>
              <text x={226} y={84} fill="var(--ph-b)">화살표: 자계 H</text>
              <text x={226} y={118} fill="var(--muted)">감싼 전류</text>
              <text x={226} y={137} fontSize="16" fontWeight={700} fill="var(--text)">{`${Math.round(enc * 100)}%`}</text>
              <text x={226} y={162} fill="var(--muted)">자계(겉면이 1)</text>
              <text x={226} y={181} fontSize="16" fontWeight={700} fill="var(--text)">{h.toFixed(2)}</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 124" role="img" aria-label="축에서의 거리에 따른 자계 곡선">
            <Axes s={s} xTicks={[0, 1, 2, 3]} yTicks={[0, 0.5, 1]} yLabel="자계 H" xLabel="축에서의 거리 r" fmtX={(v) => (v === 0 ? '0' : v === 1 ? 'a' : `${v}a`)} />
            <path d={s.path((v) => profile(body, v), 0, 3, 300)} fill="none" stroke="var(--ph-b)" strokeWidth={2.6} />
            <circle cx={s.x(x)} cy={s.y(h)} r={5} fill="var(--ph-b)" />
          </svg>
          <Slider label="반지름 r" min={0} max={3} step={0.05} value={x} onChange={setX} format={(v) => (v === 0 ? '0' : `${v.toFixed(2)}a`)} />
          <p className="fig-note">{note(body, x)}</p>
          {body !== 'coax' && <p className="legend-row">도는 길이 크면 단면 그림 전체를 줄여 그린다.</p>}
        </div>
      )}
    </FigFrame>
  );
}
