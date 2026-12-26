import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { Nodes, Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { corrected } from './ac-power.math';

const P = 12;
const VOLT = 200;
const [OX, OY, U] = [78, 128, 6.6];

/** 콘덴서의 무효전력은 부하의 무효전력과 반대 방향이라, P 는 그대로인데 피상전력과 전원 전류가 줄어든다 */
export default function PowerFactor() {
  const [pf, setPf] = useState(0.6);
  const [qc, setQc] = useState(7);
  const r = corrected(P, pf, qc);
  const px = OX + P * U;
  const y1 = OY - r.q1 * U;
  const y2 = OY - r.q * U;
  const amps = (s: number) => (s * 1000) / VOLT;
  // 화면의 역률이 1.00 으로 보이는 범위
  const done = r.pf >= 0.995;
  const state = done ? '역률이 거의 1이다. 전원 전류가 거의 가장 작다.' : r.q > 0 ? '전류가 전압보다 뒤진다(지상).' : '콘덴서가 너무 커서 전류가 앞선다(진상).';
  return (
    <FigFrame title="전력삼각형과 역률 개선">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 74" role="img" aria-label="전원에 부하와 콘덴서를 병렬로 이은 회로">
            <Wire pts={[[50, 22], [50, 16], [300, 16], [300, 20]]} />
            <Wire pts={[[50, 50], [50, 64], [300, 64], [300, 60]]} />
            <Round x={50} y={36} mark="~" label="200 V" lx={70} />
            <Txt x={30} y={20}>+</Txt>
            <Txt x={30} y={60}>−</Txt>
            <Arrow x1={96} y1={9} x2={126} y2={9} color="var(--flow)" />
            <Txt x={136} y={13} color="var(--flow)">I</Txt>
            <Wire pts={[[190, 16], [190, 20]]} />
            <Sym kind="C" x={190} y={20} rot={90} len={40} color="var(--ph-c)" label="콘덴서" />
            <Wire pts={[[190, 60], [190, 64]]} />
            <Sym kind="Z" x={300} y={20} rot={90} len={40} label="부하" />
            <Nodes at={[[190, 16], [190, 64]]} />
          </svg>
          <p className="legend-row" style={{ padding: '0 14px' }}>
            <span><i style={{ background: 'var(--ph-a)' }} />유효 P</span>
            <span><i style={{ background: 'var(--ph-b)' }} />무효 Q</span>
            <span><i style={{ background: 'var(--ph-c)' }} /><em style={{ fontStyle: 'normal' }}>콘덴서 Q<sub>c</sub></em></span>
            <span><i style={{ background: 'var(--text)' }} />피상 S</span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label="유효전력, 무효전력, 콘덴서의 무효전력과 피상전력을 나타낸 전력삼각형">
            <line x1={20} y1={OY} x2={340} y2={OY} stroke="var(--line)" />
            <line x1={OX} y1={OY} x2={px} y2={y1} stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="6 4" />
            <Arrow x1={px} y1={OY} x2={px} y2={y1} color="var(--ph-b)" width={2.4} head={9} />
            <Arrow x1={OX} y1={OY} x2={px} y2={OY} color="var(--ph-a)" width={2.4} head={9} />
            {qc > 0 && (
              <>
                <line x1={px} y1={y1} x2={px + 16} y2={y1} stroke="var(--muted)" strokeDasharray="3 3" />
                <Arrow x1={px + 16} y1={y1} x2={px + 16} y2={y2} color="var(--ph-c)" width={2.4} head={9} />
                <line x1={px} y1={y2} x2={px + 16} y2={y2} stroke="var(--muted)" strokeDasharray="3 3" />
              </>
            )}
            <Arrow x1={OX} y1={OY} x2={px} y2={y2} color="var(--text)" width={2.6} head={10} />
            <g fontSize="13" fill="var(--text)">
              <text x={px + 30} y={40}>{`처음 Q ${r.q1.toFixed(1)} kvar`}</text>
              <text x={px + 30} y={58}>{`콘덴서 ${qc} kvar`}</text>
              <text x={px + 30} y={76}>{`남은 Q ${Math.abs(r.q) < 0.05 ? '0.0' : minus(r.q.toFixed(1))} kvar`}</text>
            </g>
          </svg>
          <div className="fig-body">
            <Slider label="부하의 역률" min={0.6} max={0.95} step={0.05} value={pf} onChange={(v) => setPf(Math.round(v * 100) / 100)} format={(v) => v.toFixed(2)} />
            <Slider label="콘덴서 Q_c" min={0} max={20} step={1} value={qc} onChange={setQc} format={(v) => `${v} kvar`} />
            <p className="fig-note">
              <strong>{`S ${r.s1.toFixed(1)} → ${r.s.toFixed(1)} kVA, 전류 ${amps(r.s1).toFixed(0)} → ${amps(r.s).toFixed(0)} A`}</strong><br />
              {`개선한 뒤의 역률 ${r.pf.toFixed(2)}. ${state}`}<br />
              I는 부하 쪽으로 들어갈 때가 +다. 부하는 200 V, P = 12 kW로 정했다. 점선 빗변이 콘덴서를 달기 전이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
