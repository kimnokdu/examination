import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { htmlSub } from '../../../visuals/common/sub';
import { Slider } from '../../../visuals/common/Slider';
import { Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { angleDeg, magnitude } from './complex.math';
import { capacitorZ, inductorZ, resistorZ, seriesZ } from './impedance.math';

const R = 30;
/** 기준으로 삼는 전류(실효값) */
const I = 2;
const [OX, OY, U] = [120, 128, 0.7];

/** 직렬에서는 전류가 같고 V_L 과 V_C 가 정반대라서 서로 지운다. 남는 X 의 부호가 앞섬과 뒤짐을 정한다 */
export default function SeriesPhasor() {
  const [xl, setXl] = useState(60);
  const [xc, setXc] = useState(20);
  const z = seriesZ(resistorZ(R), inductorZ(1, xl), capacitorZ(1, 1 / Math.max(xc, 1e-9)));
  const x = xl - xc;
  const size = magnitude(z);
  const theta = Math.round(angleDeg(z));
  const [vr, vl, vc] = [I * R, I * xl, I * xc];
  const px = OX + vr * U;
  const top = OY - vl * U;
  const end = OY - x * I * U;
  // 남는 리액턴스가 없으면 V 가 V_R 을 덮으므로 위로 벌려 둔다
  const lift = x === 0 ? 9 : 0;
  return (
    <FigFrame title="직렬 회로의 전압 벡터">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 58" role="img" aria-label="저항, 코일, 콘덴서가 직렬로 이어지고 같은 전류 I가 흐른다">
            <Wire pts={[[40, 30], [70, 30]]} />
            <Sym kind="R" x={70} y={30} len={60} color="var(--ph-a)" label="R" ly={13} />
            <Sym kind="L" x={150} y={30} len={60} color="var(--ph-b)" label="X_L" ly={13} />
            <Sym kind="C" x={230} y={30} len={60} color="var(--ph-c)" label="X_C" ly={13} />
            <Wire pts={[[130, 30], [150, 30]]} />
            <Wire pts={[[210, 30], [230, 30]]} />
            <Wire pts={[[290, 30], [320, 30]]} />
            <Arrow x1={38} y1={46} x2={68} y2={46} color="var(--flow)" />
            <Txt x={78} y={50} color="var(--flow)">I</Txt>
          </svg>
          <p className="legend-row" style={{ padding: '0 14px' }}>
            <span><i style={{ background: 'var(--ph-a)' }} /><em style={{ fontStyle: 'normal' }}>V<sub>R</sub></em></span>
            <span><i style={{ background: 'var(--ph-b)' }} /><em style={{ fontStyle: 'normal' }}>V<sub>L</sub></em></span>
            <span><i style={{ background: 'var(--ph-c)' }} /><em style={{ fontStyle: 'normal' }}>V<sub>C</sub></em></span>
            <span><i style={{ background: 'var(--text)' }} />V</span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 256" role="img" aria-label="전류를 오른쪽으로 두고 저항, 코일, 콘덴서의 전압을 이어 붙인 벡터도">
            <line x1={20} y1={OY} x2={340} y2={OY} stroke="var(--line)" />
            <Arrow x1={40} y1={OY} x2={96} y2={OY} color="var(--flow)" width={2.4} head={9} />
            <Txt x={62} y={OY - 9} color="var(--flow)" size={13}>I 기준</Txt>
            <Arrow x1={OX} y1={OY} x2={px} y2={OY} color="var(--ph-a)" width={2.4} head={9} />
            {xl > 0 && <Arrow x1={px} y1={OY} x2={px} y2={top} color="var(--ph-b)" width={2.4} head={9} />}
            {xc > 0 && (
              <>
                <line x1={px} y1={top} x2={px + 14} y2={top} stroke="var(--muted)" strokeDasharray="3 3" />
                <Arrow x1={px + 14} y1={top} x2={px + 14} y2={end} color="var(--ph-c)" width={2.4} head={9} />
                <line x1={px} y1={end} x2={px + 14} y2={end} stroke="var(--muted)" strokeDasharray="3 3" />
              </>
            )}
            <Arrow x1={OX} y1={OY - lift} x2={px} y2={end - lift} color="var(--text)" width={2.6} head={10} />
          </svg>
          <div className="fig-body">
            <Slider label="X_L" min={0} max={80} step={5} value={xl} onChange={setXl} format={(a) => `${a} Ω`} />
            <Slider label="X_C" min={0} max={80} step={5} value={xc} onChange={setXc} format={(a) => `${a} Ω`} />
            <p className="fig-note">
              <strong>{`Z = 30 ${x < 0 ? '−' : '+'} j${Math.abs(x)} Ω, V = ${(I * size).toFixed(1)} V`}</strong><br />
              {xl === 0 && xc === 0 ? '저항만 남는다. 전압과 전류가 동상이다.' : x === 0 ? '전압과 전류가 동상이다(직렬공진).' : x > 0 ? `전류가 전압보다 ${theta}° 뒤진다(유도성).` : `전류가 전압보다 ${minus(String(-theta))}° 앞선다(용량성).`}<br />
              {htmlSub(`V_R = ${vr} V, V_L = ${vl} V, V_C = ${vc} V.`)} I = 2 A, R = 30 Ω이다. 전류 화살표는 전압과 눈금이 다르다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
