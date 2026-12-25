import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { enclosed, ringField, type Place } from './displacement.math';

const [CX, CY] = [108, 100];
/** 반지름 a 의 픽셀. 고리가 커지면 극판을 함께 줄여 그림 안에 둔다 */
const unit = (x: number) => Math.min(58, 88 / Math.max(x, 1));
const LEN = 34; // r = a 에서의 자계 화살표
const s = makeScale({ x0: 40, x1: 340, y0: 24, y1: 92 }, [0, 2.6], [0, 2]);
/** 극판에 고르게 놓은 점(변위전류) */
const DOTS = [[0, 0], ...[0.36, 0.72].flatMap((r, k) => Array.from({ length: 6 * (k + 1) }, (_, i) => { const f = (i * Math.PI) / (3 * (k + 1)); return [r * Math.cos(f), r * Math.sin(f)]; }))];

/** 극판 사이의 자계는 안에서 거리에 비례해 커지다가, 극판 밖에서는 전선 둘레의 자계와 꼭 같아진다 */
export default function GapProfile() {
  const [place, setPlace] = useState<Place>('gap');
  const [x, setX] = useState(0.7);
  const h = ringField(place, x);
  const U = unit(x);
  const share = Math.round(100 * enclosed(place, x));
  return (
    <FigFrame title="전선 둘레와 극판 사이">
      {() => (
        <div className="fig-body">
          <Seg label="자리" options={[{ value: 'gap', label: '극판 사이' }, { value: 'wire', label: '전선 둘레' }] as const} value={place} onChange={setPlace} />
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="위에서 내려다본 단면. 고리와 그 안의 전류, 고리 위의 자계">
            <circle cx={CX} cy={CY} r={U} fill="var(--m-alu)" fillOpacity={place === 'gap' ? 0.45 : 0} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray={place === 'gap' ? undefined : '2 3'} />
            {place === 'gap' ? DOTS.map(([a, b], i) => <circle key={i} cx={CX + a * U} cy={CY - b * U} r={2} fill="var(--flow)" />) : <circle cx={CX} cy={CY} r={5} fill="var(--flow)" />}
            <circle cx={CX} cy={CY} r={x * U} fill="none" stroke="var(--ph-b)" strokeWidth={1.6} strokeDasharray="5 4" />
            {[20, 110, 200, 290].map((d) => {
              const f = (d * Math.PI) / 180;
              const [u, v] = [CX + x * U * Math.cos(f), CY - x * U * Math.sin(f)];
              return <Arrow key={d} x1={u} y1={v} x2={u - LEN * h * Math.sin(f)} y2={v - LEN * h * Math.cos(f)} color="var(--ph-b)" width={2.8} head={9} />;
            })}
            <g fontSize="12">
              <text x={222} y={24} fill="var(--flow)">{place === 'gap' ? '점: 변위전류' : '큰 점: 전선의 전류'}</text>
              <text x={222} y={42} fill="var(--flow)">(앞으로 나온다)</text>
              <text x={222} y={66} fill="var(--ph-b)">점선: 도는 고리</text>
              <text x={222} y={84} fill="var(--ph-b)">화살표: 자계 H</text>
              <text x={222} y={114} fill="var(--muted)">감싼 전류</text>
              <text x={222} y={133} fontSize="16" fontWeight={700} fill="var(--text)">{`${share}%`}</text>
              <text x={222} y={158} fill="var(--muted)">자계(r = a에서 1)</text>
              <text x={222} y={177} fontSize="16" fontWeight={700} fill="var(--text)">{h.toFixed(2)}</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 126" role="img" aria-label="거리에 따른 자계. 극판 사이와 전선 둘레의 두 곡선">
            <Axes s={s} xTicks={[0, 1, 2]} yTicks={[0, 1, 2]} yLabel="자계 H" xLabel="축에서의 거리 r" fmtX={(v) => (v === 0 ? '0' : v === 1 ? 'a' : `${v}a`)} />
            <path d={s.path((v) => 1 / v, 0.5)} fill="none" stroke="var(--ph-b)" strokeWidth={place === 'wire' ? 2.8 : 1.2} strokeDasharray={place === 'wire' ? undefined : '4 3'} />
            <path d={s.path((v) => (v > 1 ? 1 / v : v))} fill="none" stroke="var(--ph-b)" strokeWidth={place === 'gap' ? 2.8 : 1.2} strokeDasharray={place === 'gap' ? undefined : '4 3'} />
            <circle cx={s.x(x)} cy={s.y(h)} r={5} fill="var(--ph-b)" />
          </svg>
          <Slider label="반지름 r" min={0.5} max={2.5} step={0.05} value={x} onChange={setX} format={(v) => `${v.toFixed(2)}a`} />
          <p className="fig-note">{x < 1
            ? place === 'gap' ? '고리가 변위전류의 일부만 감싼다. 감싼 몫은 r²에, 길은 r에 비례하므로 자계는 r에 비례한다.' : '전선의 전류를 모두 감싼다. 가까울수록 길이 짧아 자계가 세다.'
            : '어느 쪽이든 전류를 모두 감싼다. 두 곡선이 겹쳐 자계가 똑같다.'}</p>
          <p className="legend-row">고리가 크면 단면 그림 전체를 줄여 그린다.</p>
        </div>
      )}
    </FigFrame>
  );
}
