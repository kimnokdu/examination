import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { enclosed, field, type Body } from './gauss-profile.math';

const NAMES = [{ value: 'metal', label: '도체구' }, { value: 'ball', label: '고른 구' }, { value: 'rod', label: '고른 원통' }] as const;
const [CX, CY] = [112, 110]; // 단면의 중심
/** 반지름 a 의 픽셀. 가우스면이 커지면 둘 다 함께 줄여 화살표까지 그림 안에 둔다 */
const unit = (x: number) => 44 * Math.min(1, 2 / Math.max(1, x));
/** 겉면의 전계를 나타내는 화살표 길이 */
const LEN = 36;
const s = makeScale({ x0: 44, x1: 340, y0: 24, y1: 88 }, [0, 3], [0, 1]);
/** 속에 고르게 찬 전하를 점으로 */
const DOTS = [-2, -1, 0, 1, 2].flatMap((i) => [-2, -1, 0, 1, 2].map((j) => [i * 0.38 + (j % 2) * 0.1, j * 0.38])).filter(([x, y]) => Math.hypot(x, y) < 0.9);
const RING = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);

const curve = (body: Body) => (body === 'metal'
  ? `M${s.x(0)} ${s.y(0)}H${s.x(1)}M${s.x(1)} ${s.y(1)}${s.path((x) => field(body, x), 1).slice(1).replace(/^[\d.]+ [\d.]+/, '')}`
  : s.path((x) => field(body, x), 0, 3, 240));

const NOTE: Record<Body, [string, string]> = {
  metal: ['도체에서는 전하가 겉면에만 있다. 안에 그린 면은 전하를 하나도 감싸지 않으므로 전계가 0이다.', '면이 전하를 모두 감쌌다. 밖에서는 가운데의 점전하와 똑같이 거리의 제곱에 반비례한다.'],
  ball: ['감싼 전하는 r³에, 넓이는 r²에 비례한다. 나누면 전계는 r에 비례해 커진다.', '밖에서는 감싼 전하가 더 늘지 않고 넓이만 커진다. 전계는 거리의 제곱에 반비례한다.'],
  rod: ['감싼 전하는 r²에, 옆넓이는 r에 비례한다. 나누면 전계는 r에 비례해 커진다.', '밖에서는 선전하와 같다. 감싼 전하는 그대로이고 옆넓이가 r에 비례하므로 전계는 1/r로 준다.'],
};

/** 전하 속에서는 가우스면이 감싼 만큼만 세므로 전계 곡선이 겉면에서 꺾이거나 뛴다 */
export default function GaussProfile() {
  const [body, setBody] = useState<Body>('ball');
  const [x, setX] = useState(0.6);
  const e = field(body, x);
  const q = enclosed(body, x);
  const A = unit(x);
  return (
    <FigFrame title="대전체 안팎의 전계">
      {() => (
        <div className="fig-body">
          <Seg label="대전체" options={NAMES} value={body} onChange={(v) => setBody(v)} />
          <svg className="viz-svg" viewBox="0 0 360 220" role="img" aria-label="대전체의 단면과 가우스면, 그 면에서의 전계 화살표">
            <circle cx={CX} cy={CY} r={A} fill="var(--pole-n)" fillOpacity={body === 'metal' ? 0.08 : 0.22} stroke="var(--pole-n)" strokeWidth={1} />
            {body === 'metal'
              ? RING.map(([a, b], i) => <circle key={i} cx={CX + a * A} cy={CY + b * A} r={3} fill="var(--pole-n)" />)
              : DOTS.map(([a, b], i) => <circle key={i} cx={CX + a * A} cy={CY + b * A} r={2.2} fill="var(--pole-n)" fillOpacity={Math.hypot(a, b) <= x ? 1 : 0.35} />)}
            {x > 0 && <circle cx={CX} cy={CY} r={x * A} fill="var(--accent)" fillOpacity={0.1} stroke="var(--accent)" strokeWidth={2} strokeDasharray="5 4" />}
            {x > 0 && e > 0 && RING.filter((_, i) => i % 2 === 0).map(([a, b], i) => {
              // 길이는 전계에 비례한다. 짧으면 촉도 함께 작아진다
              const from = x * A;
              const len = LEN * e;
              const head = Math.min(7, len);
              const at = (d: number, side = 0) => `${CX + a * d - b * side} ${CY - b * d - a * side}`;
              return (
                <g key={i} fill="var(--ph-a)">
                  <path d={`M${at(from)}L${at(from + len - head)}`} stroke="var(--ph-a)" strokeWidth={2} />
                  <path d={`M${at(from + len)}L${at(from + len - head, head * 0.6)}L${at(from + len - head, -head * 0.6)}Z`} />
                </g>
              );
            })}
            <g fontSize="12">
              <text x={228} y={36} fill="var(--pole-n)">대전체의 반지름 a</text>
              <text x={228} y={56} fill="var(--accent)">점선: 가우스면</text>
              <text x={228} y={76} fill="var(--ph-a)">화살표: 전계</text>
              <text x={228} y={100} fill="var(--muted)">감싼 전하</text>
              <text x={228} y={119} fontSize="16" fontWeight={700} fill="var(--text)">{`${Math.round(q * 100)}%`}</text>
              <text x={228} y={144} fill="var(--muted)">전계(겉면이 1)</text>
              <text x={228} y={163} fontSize="16" fontWeight={700} fill="var(--text)">{e.toFixed(2)}</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 122" role="img" aria-label="중심에서의 거리에 따른 전계 곡선">
            <Axes s={s} xTicks={[0, 1, 2, 3]} yTicks={[0, 0.5, 1]} yLabel="전계 E" xLabel="중심(축)에서의 거리 r" fmtX={(v) => (v === 0 ? '0' : v === 1 ? 'a' : `${v}a`)} />
            {body === 'metal' && <path d={`M${s.x(1)} ${s.y(0)}V${s.y(1)}`} stroke="var(--ph-a)" strokeWidth={1.4} strokeDasharray="3 3" fill="none" />}
            <path d={curve(body)} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
            <circle cx={s.x(x)} cy={s.y(e)} r={5} fill="var(--ph-a)" />
            <text x={340} y={17} fontSize="12" textAnchor="end" fill="var(--muted)">{svgSub(body === 'rod' ? '밖: 1/r' : '밖: 1/r²')}</text>
          </svg>
          <Slider label="가우스면의 반지름" min={0} max={3} step={0.05} value={x} onChange={setX} format={(v) => `${v.toFixed(2)}a`} />
          <p className="fig-note">{NOTE[body][x < 1 ? 0 : 1]}</p>
          <p className="legend-row">가우스면이 크면 단면 그림 전체를 줄여 그린다.</p>
        </div>
      )}
    </FigFrame>
  );
}
