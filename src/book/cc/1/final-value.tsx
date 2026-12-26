import { useState } from 'react';
import { RichText } from '../../../components/RichText';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { FINALS, usable, type FinalCase } from './laplace.math';

const VERDICT: Record<FinalCase, string> = {
  settle: '극점이 왼쪽에 있다. f(t)가 2.5에 다가가 머문다. 정리의 값도 2.5다.',
  ring: '복소수 극점도 왼쪽이면 된다. 출렁이다가 2에 다가가 머문다. 정리의 값과 같다.',
  swing: '극점이 세로축 위에 있다. 0을 지나치기만 하고 머물지 않아 끝값이 없다. 식이 주는 0은 틀린 답이다.',
  grow: '극점이 오른쪽에 있다. f(t)는 점선에서 멀어지며 끝없이 커진다. 식이 주는 −1은 틀린 답이다.',
};

/** × 옆에 적는 극점의 값과 자리. 켤레인 것은 위쪽과 아래쪽에 따로 적는다 */
const POLE_NAMES: Record<FinalCase, readonly (readonly [string, number, number])[]> = {
  settle: [['−2', -2, 0]],
  ring: [['−1+j√3', -1, Math.sqrt(3)], ['−1−j√3', -1, -Math.sqrt(3)]],
  swing: [['+j3', 0, 3], ['−j3', 0, -3]],
  grow: [['1', 1, 0]],
};

/** 최종값 정리는 sF(s) 의 극점이 모두 왼쪽에 있을 때만 실제 끝값을 준다는 것을 알게 된다 */
export default function FinalValue() {
  const [kind, setKind] = useState<FinalCase>('settle');
  const c = FINALS[kind];
  const s = makeScale({ x0: 34, x1: 236, y0: 20, y1: 162 }, [0, 6], [-2, 4]);
  const p = makeScale({ x0: 260, x1: 348, y0: 40, y1: 140 }, [-3, 2], [-4, 4]);
  return (
    <FigFrame title="최종값 정리를 쓸 수 있는가">
      {() => (
        <div className="fig-body">
          <p className="fig-note" style={{ textAlign: 'center', minHeight: '3.2em' }}>
            <RichText text={`$F(s)=${c.tex}$`} />
          </p>
          <svg className="viz-svg" viewBox="0 0 360 196" role="img" aria-label="왼쪽은 시간함수와 정리가 주는 값, 오른쪽은 sF(s)의 극점">
            <Axes s={s} xTicks={[0, 2, 4, 6]} yTicks={[-2, 0, 2, 4]} yLabel="f(t)" xLabel="t (s)" />
            <line x1={34} y1={s.y(0)} x2={236} y2={s.y(0)} stroke="var(--muted)" />
            <line x1={34} y1={s.y(c.limit)} x2={236} y2={s.y(c.limit)} stroke="var(--ph-c)" strokeWidth={2} strokeDasharray="7 4" />
            <path d={s.path(c.f, 0, 6, 480)} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
            <rect x={p.x(-3)} y={40} width={p.x(0) - p.x(-3)} height={100} fill="var(--ph-b)" opacity={0.16} />
            <line x1={p.x(0)} y1={36} x2={p.x(0)} y2={144} stroke="var(--muted)" strokeWidth={1.4} />
            <line x1={260} y1={p.y(0)} x2={348} y2={p.y(0)} stroke="var(--muted)" />
            {c.poles.map(([re, im]) => (
              <path key={`${re},${im}`} d={`M${p.x(re) - 5} ${p.y(im) - 5}L${p.x(re) + 5} ${p.y(im) + 5}M${p.x(re) - 5} ${p.y(im) + 5}L${p.x(re) + 5} ${p.y(im) - 5}`} fill="none" stroke="var(--text)" strokeWidth={2.6} />
            ))}
            {POLE_NAMES[kind].map(([name, re, im]) => (
              <text key={name} x={im === 0 ? p.x(re) : p.x(re) - 8} y={im === 0 ? p.y(0) - 10 : p.y(im) + 4} fontSize="12" textAnchor={im === 0 ? 'middle' : 'end'} fill="var(--text)">{name}</text>
            ))}
            <text x={304} y={28} fontSize="12" textAnchor="middle" fill="var(--text)">sF(s)의 극점</text>
            <text x={p.x(-1.5)} y={158} fontSize="12" textAnchor="middle" fill="var(--muted)">왼쪽</text>
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--ph-a)' }} />f(t)</span>
            <span><i className="dash" style={{ background: 'var(--ph-c)' }} />sF(s)에서 s를 0으로<output>{minus(c.limit)}</output></span>
          </p>
          <p className="fig-note" aria-live="polite">{`${usable(c) ? '쓸 수 있다. ' : '쓸 수 없다. '}${VERDICT[kind]}`}</p>
          <Seg label="보기" options={[{ value: 'settle', label: '멎는다' }, { value: 'ring', label: '출렁이다 멎는다' }, { value: 'swing', label: '계속 흔들린다' }, { value: 'grow', label: '커진다' }]} value={kind} onChange={setKind} />
        </div>
      )}
    </FigFrame>
  );
}
