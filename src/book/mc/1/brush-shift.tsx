import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { crossShare, currentSign, demagShare, groupField, isDemag, type ReactionParams } from './armature-reaction.math';

const [CX, CY, R] = [128, 122, 78];
const RAD = Math.PI / 180;
const at = (d: number, r: number): [number, number] => [CX + r * Math.cos(d * RAD), CY - r * Math.sin(d * RAD)];
/** 자극: 안쪽이 둥근 덩어리 */
const pole = (side: 1 | -1) => { const r = R + 14; const [x, y] = [r * Math.cos(50 * RAD), r * Math.sin(50 * RAD)]; return `M${CX + side * x} ${CY - y}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${CX + side * x} ${CY + y}L${CX + side * 112} ${CY + y}L${CX + side * 112} ${CY - y}Z`; };
/** 도체 사이에 경계가 오게 하여, 옮긴 각이 5°의 배수일 때 도체가 경계에 걸리지 않는다 */
const BARS = Array.from({ length: 36 }, (_, i) => i * 10 + 5);
const LONG = 62;

/** 브러시를 옮기면 옮긴 각의 두 배 안에 든 도체의 전류가 주자속을 깎는다 */
export default function BrushShift() {
  const [mode, setMode] = useState<ReactionParams['mode']>('generator');
  const [size, setSize] = useState(20);
  const beta = mode === 'generator' ? size : -size;
  const dir = (want: 'demag' | 'cross') => { const [x, y] = groupField(beta, mode, want); const l = Math.hypot(x, y); return l < 1e-6 ? [0, 0] : [x / l, y / l]; };
  const [demag, cross] = [Math.round(demagShare(size) * 100), 100 - Math.round(demagShare(size) * 100)];
  const [dx] = dir('demag');
  const [, cy] = dir('cross');
  return (
    <FigFrame title="브러시를 옮기면 생기는 감자 기자력">
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span><i style={{ background: 'var(--ph-a)' }} />감자 도체</span><span><i style={{ background: 'var(--accent)' }} />교차 도체</span></p>
          <svg className="viz-svg" viewBox="0 0 360 246" role="img" aria-label="전기자 둘레의 도체를 감자 도체와 교차 도체로 가른 단면과 두 기자력의 크기">
            <path d={pole(-1)} fill="var(--pole-n)" opacity={0.35} />
            <path d={pole(1)} fill="var(--pole-s)" opacity={0.35} />
            <text x={28} y={CY + 5} fontSize="14" fontWeight={700} textAnchor="middle" fill="var(--pole-n)">N</text>
            <text x={228} y={CY + 5} fontSize="14" fontWeight={700} textAnchor="middle" fill="var(--pole-s)">S</text>
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--m-iron)" strokeWidth={1.4} />
            {[90, 270].map((d) => { const [a, b] = [at(d, 50), at(d, R + 24)]; return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--muted)" strokeDasharray="3 3" />; })}
            {BARS.map((d) => {
              const [x, y] = at(d, R - 11);
              const color = isDemag(d, beta) ? 'var(--ph-a)' : 'var(--accent)';
              const i = currentSign(d, mode, beta);
              return <g key={d}><circle cx={x} cy={y} r={5.2} fill="var(--surface)" stroke={color} strokeWidth={1.6} />{i > 0 ? <circle cx={x} cy={y} r={2} fill={color} /> : <path d={`M${x - 2.6} ${y - 2.6}L${x + 2.6} ${y + 2.6}M${x - 2.6} ${y + 2.6}L${x + 2.6} ${y - 2.6}`} stroke={color} strokeWidth={1.5} />}</g>;
            })}
            {[90, 270].map((d) => { const [a, b] = [at(d + beta, R + 1), at(d + beta, R + 16)]; return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--text)" strokeWidth={9} />; })}
            <path d={`M${at(-35, 30).join(' ')}A30 30 0 1 0 ${at(215, 30).join(' ')}`} fill="none" stroke="var(--muted)" strokeWidth={1.6} />
            <Arrow x1={at(208, 30)[0]} y1={at(208, 30)[1]} x2={at(236, 31)[0]} y2={at(236, 31)[1]} color="var(--muted)" width={1.6} head={8} />
            <text x={CX} y={CY + 4} fontSize="12" textAnchor="middle" fill="var(--muted)">도는 쪽</text>
            <g fontSize="12">
              <text x={256} y={26} fill="var(--ph-b)">주자속의 방향</text>
              <Arrow x1={264} y1={42} x2={264 + LONG} y2={42} color="var(--ph-b)" width={2.4} />
              <text x={256} y={76} fill="var(--ph-a)">감자 {demag}%</text>
              {size > 0 && <Arrow x1={dx < 0 ? 264 + LONG : 264} y1={92} x2={(dx < 0 ? 264 + LONG : 264) + dx * LONG * demagShare(size)} y2={92} color="var(--ph-a)" width={3} />}
              <text x={256} y={126} fill="var(--accent)">교차 {cross}%</text>
              <Arrow x1={295} y1={cy > 0 ? 138 + LONG : 138} x2={295} y2={(cy > 0 ? 138 + LONG : 138) - cy * LONG * crossShare(size)} color="var(--accent)" width={3} />
            </g>
          </svg>
          <Slider label="브러시를 옮긴 각" min={0} max={40} step={5} value={size} onChange={setSize} format={(v) => `${v}°`} />
          <Seg label="기계" options={[{ value: 'generator', label: '발전기' }, { value: 'motor', label: '전동기' }]} value={mode} onChange={setMode} />
          <p className="fig-note">{size === 0 ? '브러시가 기하학적 중성축에 있으면 전기자의 기자력은 모두 주자속과 직각이다.' : `${mode === 'generator' ? '발전기는 도는 쪽으로' : '전동기는 도는 쪽과 반대로'} ${size}° 옮겼다. 그 두 배인 ${2 * size}° 안의 도체가 위와 아래에서 주자속을 깎는다.`} 2극이라 전기각과 실제 각이 같다. 감자와 교차 화살표의 길이는 전기자 기자력에서 차지하는 몫이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
