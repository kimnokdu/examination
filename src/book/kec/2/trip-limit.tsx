import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { U0 } from './fault.math';
import { IN, MULTIPLE, trip, TYPES, type Curve } from './shock.math';

const OPTIONS = TYPES.map((t) => ({ value: t, label: `${t}형 ${IN} A` }));
const s = makeScale({ x0: 40, x1: 346, y0: 28, y1: 218 }, [0, 3], [0, 600]);

/** 고장루프임피던스가 커지면 고장전류가 줄어 차단기가 곧바로 열지 못하게 되고, 그 한계가 U0 / I_a 임을 보인다 */
export default function TripLimit() {
  const [curve, setCurve] = useState<Curve>('C');
  const [zs, setZs] = useState(0.4);
  const r = trip(curve, zs);
  const amps = Math.round(r.current);
  return (
    <FigFrame title="고장루프임피던스의 한계">
      {() => (
        <div className="fig-body">
          <Seg label="배선차단기의 형" options={OPTIONS} value={curve} onChange={setCurve} />
          <svg className="viz-svg" viewBox="0 0 360 256" role="img" aria-label="고장루프임피던스에 따른 고장전류와 차단기를 곧바로 열게 하는 전류">
            <rect x={s.x(0)} y={s.y(600)} width={s.x(r.zMax) - s.x(0)} height={s.y(0) - s.y(600)} fill="var(--accent)" opacity={0.12} />
            <Axes s={s} xTicks={[0, 1, 2, 3]} yTicks={[0, 200, 400, 600]} />
            <path d={s.path((z) => U0 / z, U0 / 600, 3)} fill="none" stroke="var(--bad)" strokeWidth={2.4} />
            <path d={`M${s.x(0)} ${s.y(r.ia)}H${s.x(3)}`} stroke="var(--accent)" strokeWidth={2} strokeDasharray="6 4" />
            <path d={`M${s.x(r.zMax)} ${s.y(0)}V${s.y(600)}`} stroke="var(--accent)" strokeWidth={1.2} />
            <circle cx={s.x(zs)} cy={s.y(r.current)} r={5.5} fill="var(--bad)" stroke="var(--surface)" strokeWidth={1.5} />
            <text x={4} y={12} fontSize="12" fill="var(--text)">전류 [A]</text>
            <text x={s.x(3)} y={252} fontSize="12" textAnchor="end" fill="var(--text)">{svgSub('Z_s [Ω]')}</text>
          </svg>
          <p className="fig-note">
            <b style={{ color: 'var(--bad)' }}>곡선</b>은 고장전류 220 V ÷ Z<sub>s</sub>, <b style={{ color: 'var(--accent)' }}>점선</b>은 I<sub>a</sub> {r.ia} A, 칠한 곳은 조건을 만족하는 Z<sub>s</sub>다.
          </p>
          <Slider label="Z_s" min={0.4} max={3} step={0.05} value={zs} onChange={(v) => setZs(Math.round(v * 100) / 100)} format={(v) => `${v.toFixed(2)} Ω`} />
          <p className="fig-note" style={{ minHeight: '5.4em' }}>
            Z<sub>s</sub> × I<sub>a</sub> = {zs.toFixed(2)} × {r.ia} = <b>{Number(r.product.toFixed(1))} V</b> {r.ok ? '≤ 220 V: 만족' : '> 220 V: 만족하지 않음'}<br />
            고장전류 약 {amps} A. 이 형의 한계는 Z<sub>s</sub> = {Number(r.zMax.toFixed(4))} Ω이다.
          </p>
          <p className="fig-note">I<sub>a</sub>는 순시트립 범위의 위 끝({curve}형은 정격의 {MULTIPLE[curve]}배)으로 잡은 보기다. 실제로는 제조사의 동작 특성에서 정한 차단시간 안에 끊는 전류를 읽는다.</p>
        </div>
      )}
    </FigFrame>
  );
}
