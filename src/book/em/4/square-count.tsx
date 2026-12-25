import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';

const TUBES = [{ value: 8, label: '전속관 8개' }, { value: 16, label: '16개' }, { value: 32, label: '32개' }] as const;
/** 바깥 도체의 반지름(px)과 가운데 */
const [R, CX, CY] = [120, 180, 132];

/** 동축 도체 사이를 네모 칸으로 나눌 때의 고리들. 칸 하나의 각이 Δ 이면 반지름은 e^Δ 배씩 커진다 */
export function rings(ratio: number, tubes: number): { step: number; count: number; radii: number[] } {
  const step = (2 * Math.PI) / tubes;
  const count = Math.log(ratio) / step;
  return { step, count, radii: Array.from({ length: Math.floor(count) + 1 }, (_, k) => Math.exp(k * step) / ratio) };
}

const polar = (r: number, a: number) => `${(CX + r * Math.cos(a)).toFixed(1)} ${(CY - r * Math.sin(a)).toFixed(1)}`;
const circle = (r: number) => `M${polar(r, 0)}A${r} ${r} 0 1 0 ${polar(r, Math.PI)}A${r} ${r} 0 1 0 ${polar(r, 0)}`;

/** 네모 칸을 세면 정전용량이 나온다: 나란히 놓인 전속관의 수 ÷ 이어진 칸의 수 */
export default function SquareCount() {
  const [ratio, setRatio] = useState(4);
  const [tubes, setTubes] = useState<number>(16);
  const { step, count, radii } = rings(ratio, tubes);
  const a = R / ratio;
  const last = radii[radii.length - 1] * R;
  return (
    <FigFrame title="네모 칸 세기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 264" role="img" aria-label="두 동축 원통 사이를 반지름 선과 원으로 네모 칸에 가깝게 나눈 단면">
            <path d={`M${polar(a, 0)}L${polar(R, 0)}A${R} ${R} 0 0 0 ${polar(R, step)}L${polar(a, step)}A${a} ${a} 0 0 1 ${polar(a, 0)}Z`} fill="var(--accent)" opacity={0.22} />
            {R - last > 0.5 && <path d={`${circle(R)}${circle(last)}`} fill="var(--muted)" fillRule="evenodd" opacity={0.25} />}
            {radii.map((r) => <circle key={r} cx={CX} cy={CY} r={r * R} fill="none" stroke="var(--accent)" strokeWidth={1.2} />)}
            {Array.from({ length: tubes }, (_, i) => <path key={i} d={`M${polar(a, i * step)}L${polar(R, i * step)}`} stroke="var(--text)" strokeWidth={0.9} />)}
            <circle cx={CX} cy={CY} r={a} fill="var(--pole-n)" />
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--pole-s)" strokeWidth={4} />
            <text className="on-fill" x={CX} y={CY + 5} fontSize="14" fontWeight={700} textAnchor="middle" fill="#fff">+</text>
          </svg>
          <Seg label="전속관의 수" options={TUBES} value={tubes} onChange={(v) => setTubes(v)} />
          <Slider label="반지름의 비 b/a" min={1.5} max={8} step={0.5} value={ratio} onChange={setRatio} format={(v) => `${v}배`} />
          <p className="fig-note">{`나란한 전속관 ${tubes}개, 관 하나에 이어진 칸 ${count.toFixed(3)}개. 1 m당 정전용량은 ε × ${tubes} ÷ ${count.toFixed(3)} = ${(tubes / count).toFixed(1)}ε 이다.`}</p>
          <p className="muted small">옅게 칠한 부채꼴이 전속관 하나다. 바깥의 회색 고리는 한 칸이 다 못 되는 나머지라 칸 수에 소수로 넣었다. 칸은 작을수록 네모에 가깝다.</p>
        </div>
      )}
    </FigFrame>
  );
}
