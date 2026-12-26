import { useState } from 'react';
import { BarArrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Round, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { twoMeters } from './three-phase.math';

const [VL, IL] = [200, 10];
/** 0 W 의 가로 자리와 1 W 의 길이. 화살표 길이가 곧 지시값이다 */
const [ZERO, PX] = [140, 0.045];
const int = (v: number) => Math.round(v) || 0;

/** 부하의 각이 커지면 두 전력계의 값이 벌어지고, 60도를 넘으면 한쪽이 음수가 된다 */
export default function TwoWattmeter() {
  const [theta, setTheta] = useState(30);
  const m = twoMeters(VL, IL, theta);
  const [w1, w2] = [int(m.w1), int(m.w2)];
  const p = w1 + w2;
  const q = int(Math.sqrt(3) * (m.w1 - m.w2));
  const rows = [
    { name: 'W_1', value: w1, y: 24, color: 'var(--ph-a)' },
    { name: 'W_2', value: w2, y: 58, color: 'var(--ph-b)' },
    { name: 'P', value: p, y: 92, color: 'var(--text)' },
  ];
  return (
    <FigFrame title="2전력계법">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label="전력계 W1의 전류코일은 a선에, W2의 전류코일은 b선에 있고 두 전압코일의 다른 끝은 c선에 이어진다">
            <Wire pts={[[30, 24], [86, 24]]} />
            <Wire pts={[[114, 24], [290, 24]]} />
            <Wire pts={[[30, 74], [166, 74]]} />
            <Wire pts={[[194, 74], [290, 74]]} />
            <Wire pts={[[30, 132], [290, 132]]} />
            <Round x={100} y={24} mark="W" label="W_1" lx={100} ly={54} anchor="middle" />
            <Round x={180} y={74} mark="W" label="W_2" lx={180} ly={104} anchor="middle" />
            {/* 전압코일: W1 은 a-c, W2 는 b-c. b선과는 점 없이 지나간다 */}
            <path d="M90 34L64 34L64 68A6 6 0 0 1 64 80L64 132" fill="none" stroke="currentColor" strokeWidth={1.5} />
            <Wire pts={[[170, 84], [144, 84], [144, 132]]} />
            <Nodes at={[[64, 132], [144, 132]]} />
            <Txt x={20} y={28}>a</Txt><Txt x={20} y={78}>b</Txt><Txt x={20} y={136}>c</Txt>
            <rect x={290} y={14} width={46} height={128} fill="none" stroke="currentColor" strokeWidth={1.6} />
            <Txt x={313} y={76}>부하</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 122" role="img" aria-label="두 전력계의 지시값과 그 합의 막대">
            <line x1={ZERO} y1={8} x2={ZERO} y2={108} stroke="var(--muted)" />
            <Txt x={ZERO} y={119} color="var(--muted)">0</Txt>
            {rows.map((r) => (
              <g key={r.name}>
                <Txt x={20} y={r.y + 4} size={13}>{r.name}</Txt>
                {Math.abs(r.value) > 0 && <BarArrow x1={ZERO} x2={ZERO + r.value * PX} y={r.y} color={r.color} width={6} head={10} />}
                <Txt x={352} y={r.y + 4} size={13} anchor="end">{`${minus(String(r.value))} W`}</Txt>
              </g>
            ))}
          </svg>
          <div className="fig-body">
            <Slider label="부하의 각 θ" min={-90} max={90} step={5} value={theta} onChange={setTheta} format={(v) => `${minus(String(v))}°`} />
            <p className="fig-note">
              <strong>Q = √3 × (W<sub>1</sub> − W<sub>2</sub>) = {minus(String(q))} var</strong><br />
              {w1 < 0 || w2 < 0 ? '음수인 전력계는 바늘이 거꾸로 간다.' : w1 === 0 || w2 === 0 ? '한 전력계가 0을 가리킨다.' : '두 전력계 모두 양수다.'}<br />
              선간 200 V, 선전류 10 A, 상순 a-b-c로 정했다. θ가 +면 지상이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
