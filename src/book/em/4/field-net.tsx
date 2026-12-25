import { useId, useMemo, useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { arrows, C, LOG, net, R0, spot, WIRE, type Layout, type P2 } from './net.math';

const LAYOUTS = [{ value: 'line', label: '선 하나' }, { value: 'pair', label: '선 둘 +, −' }, { value: 'corner', label: '직각 모서리' }] as const;
const ROLES = [{ value: false, label: '원래대로' }, { value: true, label: '두 선 맞바꾸기' }] as const;
const H = 270;
const ELECTRODES = [-4, 9] as const;
const PX = { line: (x: number) => 180 + 60 * x, pair: (x: number) => 180 + 60 * x, corner: (x: number) => 26 + 78 * x };
const PY = { line: (y: number) => 135 - 60 * y, pair: (y: number) => 135 - 60 * y, corner: (y: number) => 244 - 78 * y };

/** 도체(전극)가 무엇인지 */
const NOTES: Record<Layout, [string, string]> = {
  line: ['가운데의 가는 원통이 +, 둘레의 큰 원통이 −다. 동축 케이블의 단면이다.', '한 평면을 가운데에서 갈라 왼쪽 판에 +, 오른쪽 판에 −를 준 모습이다. 전기력선은 반원이다.'],
  pair: ['왼쪽 도선이 −, 오른쪽 도선이 +인 나란한 두 전선의 단면이다.', '한 평면에서 가운데 띠에 +, 양쪽 바깥에 −를 준 모습이다. 두 점은 좁은 틈이다.'],
  corner: ['직각으로 꺾인 도체(굵은 선)가 0 V이고, 안쪽으로 갈수록 전위가 높다.', '쌍곡선 모양의 두 전극(빨강 +, 파랑 −) 사이다. 앞서 도체였던 두 직선은 이제 전기력선이다.'],
};

/** 전기력선과 등전위선이 직각으로 짜는 네모 그물. 칸이 작은 곳일수록 전계가 세다 */
export default function FieldNet() {
  const id = useId();
  const [layout, setLayout] = useState<Layout>('pair');
  const [swap, setSwap] = useState(false);
  const [fine, setFine] = useState(1);
  const [px, py] = [PX[layout], PY[layout]];
  const { a, b } = useMemo(() => net(layout, fine), [layout, fine]);
  // 맞바꾼 모서리는 두 전극 x² − y² = −4, 9 사이에만 전계가 있다
  const between = ([x, y]: P2) => x * x - y * y > ELECTRODES[0] - 1e-6 && x * x - y * y < ELECTRODES[1] + 1e-6;
  const cut = layout === 'corner' && swap;
  const [equi, lines] = swap ? [cut ? b.filter((l) => between(l[0])) : b, cut ? a.map((l) => l.filter(between)) : a] : [a, b];
  const d = (pts: P2[]) => {
    let out = '';
    let pen = false;
    for (const [x, y] of pts) {
      const [sx, sy] = [px(x), py(y)];
      if (Math.abs(sx - 180) > 400 || Math.abs(sy - 135) > 400) { pen = false; continue; }
      out += `${pen ? 'L' : 'M'}${sx.toFixed(1)} ${sy.toFixed(1)}`;
      pen = true;
    }
    return out;
  };
  const metal = 'var(--m-steel)';
  const wall = layout === 'corner' ? `M${px(0)} 4V${py(0)}H356` : '';
  return (
    <FigFrame title="전기력선과 등전위선의 그물">
      {() => (
        <div className="fig-body">
          <Seg label="전극의 모양" options={LAYOUTS} value={layout} onChange={(v) => setLayout(v)} />
          <svg className="viz-svg" viewBox={`0 0 360 ${H}`} role="img" aria-label="전기력선과 등전위선이 직각으로 만나 네모 칸을 이루는 그림">
            <clipPath id={id}><rect x={4} y={4} width={352} height={H - 8} /></clipPath>
            <g clipPath={`url(#${id})`} fill="none">
              {equi.map((l, i) => <path key={i} d={d(l)} stroke="var(--accent)" strokeWidth={1.4} />)}
              {lines.map((l, i) => <path key={i} d={d(l)} stroke="var(--text)" strokeWidth={0.9} />)}
              {arrows(layout, fine, swap).map(({ at, to }, i) => {
                const [x, y] = [px(at[0]), py(at[1])];
                if (x < 8 || x > 352 || y < 8 || y > H - 8) return null;
                const t = Math.atan2(py(to[1]) - y, px(to[0]) - x);
                const p = (da: number) => `${(x + 5.5 * Math.cos(t + da)).toFixed(1)},${(y + 5.5 * Math.sin(t + da)).toFixed(1)}`;
                return <polygon key={i} points={`${p(0)} ${p(2.5)} ${p(-2.5)}`} fill="var(--text)" />;
              })}
            </g>
            {layout === 'line' && !swap && (
              <g>
                <circle cx={180} cy={135} r={60 * R0} fill="var(--pole-n)" />
                <circle cx={180} cy={135} r={60 * R0 * Math.exp(LOG)} fill="none" stroke="var(--pole-s)" strokeWidth={4} />
                <text className="on-fill" x={180} y={140} fontSize="15" fontWeight={700} textAnchor="middle" fill="#fff">+</text>
              </g>
            )}
            {layout === 'line' && swap && (
              <g strokeWidth={5}>
                <line x1={180 - 60 * R0 * Math.exp(LOG)} y1={135} x2={180 - 60 * R0} y2={135} stroke="var(--pole-n)" />
                <line x1={180 + 60 * R0} y1={135} x2={180 + 60 * R0 * Math.exp(LOG)} y2={135} stroke="var(--pole-s)" />
              </g>
            )}
            {layout === 'pair' && !swap && [1, -1].map((s) => {
              const cx = px((s * C) / Math.tanh(WIRE));
              return (
                <g key={s}>
                  <circle cx={cx} cy={135} r={(60 * C) / Math.sinh(WIRE)} fill={s > 0 ? 'var(--pole-n)' : 'var(--pole-s)'} />
                  <text className="on-fill" x={cx} y={140} fontSize="15" fontWeight={700} textAnchor="middle" fill="#fff">{s > 0 ? '+' : '−'}</text>
                </g>
              );
            })}
            {layout === 'pair' && swap && (
              <g strokeWidth={5}>
                <line x1={px(-C) + 4} y1={135} x2={px(C) - 4} y2={135} stroke="var(--pole-n)" />
                <line x1={4} y1={135} x2={px(-C) - 4} y2={135} stroke="var(--pole-s)" />
                <line x1={px(C) + 4} y1={135} x2={356} y2={135} stroke="var(--pole-s)" />
              </g>
            )}
            {layout === 'corner' && <path d={wall} fill="none" stroke={swap ? 'var(--text)' : metal} strokeWidth={swap ? 2 : 6} />}
            {layout === 'corner' && swap && ELECTRODES.map((v) => <path key={v} d={d(Array.from({ length: 121 }, (_, i) => spot('corner', i / 5, v)))} clipPath={`url(#${id})`} fill="none" stroke={v > 0 ? 'var(--pole-n)' : 'var(--pole-s)'} strokeWidth={5} />)}
          </svg>
          <Slider label="선의 촘촘함" min={0} max={2} step={1} value={fine} onChange={setFine} format={(i) => ['성기게', '보통', '촘촘히'][i]} />
          <Seg label="두 선의 역할" options={ROLES} value={swap} onChange={setSwap} />
          <p className="legend-row"><span><i style={{ background: 'var(--accent)' }} />등전위선</span><span><i style={{ background: 'var(--text)' }} />전기력선(화살촉)</span></p>
          <p className="fig-note">{NOTES[layout][swap ? 1 : 0]}</p>
        </div>
      )}
    </FigFrame>
  );
}
