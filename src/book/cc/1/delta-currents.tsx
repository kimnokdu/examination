import { useState } from 'react';
import { Vectors, type Vec } from '../../../motion/Vectors';
import { angleDeg, magnitude, type Complex } from './complex.math';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { deltaCurrents } from './three-phase.math';

/** 상전류의 화살표 길이 */
const U = 50;
const F = 'var(--flow)';

/** 부하의 각을 바꾸면 전류가 모두 함께 돌 뿐, 선전류는 늘 상전류의 √3배이고 30도 뒤진다 */
export default function DeltaCurrents() {
  const [theta, setTheta] = useState(30);
  const { ab, ca, a } = deltaCurrents(theta, U);
  const vec = (label: string, z: Complex, more: Partial<Vec>): Vec => ({ label, color: F, len: magnitude(z), deg: angleDeg(z), ...more });
  const list: Vec[] = [
    { label: 'V_{ab}', color: 'var(--text)', len: 84, deg: 0, width: 1.6 },
    vec('I_{ab}', ab, { dash: true }),
    vec('I_{ca}', ca, { dash: true }),
    vec('−I_{ca}', { re: -ca.re, im: -ca.im }, { from: 'I_{ab}', dash: true, width: 1.6 }),
    vec('I_a', a, { width: 3.4 }),
  ];
  return (
    <FigFrame title="Δ결선의 상전류와 선전류">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 136" role="img" aria-label="a, b, c 세 점을 잇는 Δ 부하. 선전류 I_a는 부하 쪽으로, 상전류 I_ab는 a에서 b로, I_ca는 c에서 a로 흐르는 것이 +">
            <Wire pts={[[70, 18], [200, 18]]} />
            <Wire pts={[[200, 18], [130, 108]]} />
            <Wire pts={[[200, 18], [270, 108]]} />
            <Wire pts={[[130, 108], [270, 108]]} />
            <Wire pts={[[70, 108], [130, 108]]} />
            <Wire pts={[[270, 108], [270, 130], [70, 130]]} />
            <rect x={-20} y={-8} width={40} height={16} transform="translate(165 63) rotate(-52)" fill="var(--surface)" stroke="currentColor" strokeWidth={1.8} />
            <rect x={-20} y={-8} width={40} height={16} transform="translate(235 63) rotate(52)" fill="var(--surface)" stroke="currentColor" strokeWidth={1.8} />
            <rect x={180} y={100} width={40} height={16} fill="var(--surface)" stroke="currentColor" strokeWidth={1.8} />
            <Nodes at={[[200, 18], [130, 108], [270, 108]]} />
            <Txt x={200} y={12}>a</Txt><Txt x={120} y={103}>b</Txt><Txt x={282} y={103}>c</Txt>
            <Txt x={60} y={112}>b</Txt><Txt x={60} y={134}>c</Txt><Txt x={60} y={22}>a</Txt>
            <Arrow x1={96} y1={10} x2={134} y2={10} color={F} width={2.6} />
            <Txt x={146} y={14} color={F}>I_a</Txt>
            {/* I_ab: a에서 b로(왼쪽 아래), I_ca: c에서 a로(왼쪽 위) */}
            <Arrow x1={170} y1={32} x2={146} y2={63} color={F} width={1.8} />
            <Txt x={135} y={45} color={F}>{'I_{ab}'}</Txt>
            <Arrow x1={254} y1={63} x2={230} y2={32} color={F} width={1.8} />
            <Txt x={265} y={45} color={F}>{'I_{ca}'}</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 206" role="img" aria-label="상전류 I_ab에서 I_ca를 뺀 것이 선전류 I_a인 벡터도">
            <Vectors cx={170} cy={102} list={list} />
          </svg>
          <div className="fig-body">
            <Slider label="부하의 각 θ" min={-90} max={90} step={15} value={theta} onChange={setTheta} format={(v) => `${minus(String(v))}°`} />
            <p className="fig-note">
              V<sub>ab</sub>를 기준으로 I<sub>ab</sub>는 <strong>{minus(String(-theta))}°</strong>, I<sub>a</sub>는 <strong>{minus(String(-theta - 30))}°</strong>다. 크기는 I<sub>a</sub>가 √3배다.<br />
              점선은 상전류, 굵은 실선은 선전류다. 상순 a-b-c이고, 전압과 전류는 눈금이 다르다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
