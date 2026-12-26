import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Sym, Round, Wire } from '../../../visuals/common/symbols';
import { Arrow } from '../../../visuals/common/Arrow';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { bench, BENCH, benchNoLoad } from './motor.math';

/** 전압 막대의 왼쪽 끝과 오른쪽 끝 */
const [X0, X1] = [20, 340];

/** 속도가 오르면 역기전력이 커져 저항에 남는 전압이 줄고, 그만큼 전류와 토크가 준다 */
export default function BackEmf() {
  const [N, setN] = useState(0);
  const { E, Ia, drop, T } = bench(N);
  const cut = X0 + ((X1 - X0) * E) / BENCH.V;
  const full = bench(0).Ia;
  const iw = ((X1 - X0) * Ia) / full;
  const rated = X0 + ((X1 - X0) * BENCH.rated) / full;
  return (
    <FigFrame title="속도와 역기전력">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 260" role="img" aria-label={`회전수 ${N} rpm에서 역기전력 ${E} V, 전기자 전류 ${Ia} A`}>
            <Wire pts={[[70, 48], [70, 30], [145, 30]]} />
            <Wire pts={[[195, 30], [280, 30], [280, 48]]} />
            <Wire pts={[[280, 92], [280, 106], [70, 106], [70, 92]]} />
            <Round x={70} y={70} r={22} mark="V" />
            <Sym kind="R" x={145} y={30} />
            <Round x={280} y={70} r={22} mark="E" />
            <text x={170} y={56} fontSize={13} textAnchor="middle" fill="var(--text)">{svgSub(`R_a = ${BENCH.Ra} Ω`)}</text>
            <text x={40} y={74} fontSize={13} textAnchor="end" fill="var(--text)">{`${BENCH.V} V`}</text>
            <text x={318} y={74} fontSize={13} textAnchor="start" fill="var(--text)">{`${E} V`}</text>
            {Ia > 0 && <><Arrow x1={88} y1={18} x2={128} y2={18} color="var(--flow)" width={2.5} head={9} /><text x={108} y={12} fontSize={13} textAnchor="middle" fill="var(--flow)">전류</text></>}
            <text x={X0} y={134} fontSize={13} fill="var(--text)">{`전압 ${BENCH.V} V를 둘이 나눈다`}</text>
            {E > 0 && <rect x={X0} y={142} width={cut - X0} height={22} fill="var(--text)" opacity={0.75} />}
            {drop > 0 && <rect x={cut} y={142} width={X1 - cut} height={22} fill="var(--muted)" opacity={0.55} />}
            <text x={X0} y={181} fontSize={13} fill="var(--text)">{`역기전력 E = ${E} V`}</text>
            <text x={X1} y={181} fontSize={13} textAnchor="end" fill="var(--text)">{`저항에 ${drop} V`}</text>
            <text x={X0} y={208} fontSize={13} fill="var(--flow)">{`전기자 전류 ${Ia} A`}</text>
            <rect x={X0} y={216} width={X1 - X0} height={16} fill="none" stroke="var(--line)" />
            {Ia > 0 && <rect x={X0} y={216} width={iw} height={16} fill="var(--flow)" />}
            <line x1={rated} y1={212} x2={rated} y2={237} stroke="var(--bad)" strokeWidth={2} />
            <text x={rated - 2} y={252} fontSize={12} fill="var(--bad)">{`정격 ${BENCH.rated} A`}</text>
          </svg>
          <Slider label="회전수 N" min={0} max={benchNoLoad} step={50} value={N} onChange={setN} format={(v) => `${v} rpm`} />
          <p className="fig-note">
            {N === 0 ? `멈추어 있으면 역기전력이 없어 정격의 ${Ia / BENCH.rated}배가 흐른다.` : Ia === 0 ? '역기전력이 전원 전압과 같아 전류도 토크도 없다. 손실이 없다고 본 무부하 속도다.' : `토크는 ${Math.round(T)} N·m다.`} 자속은 일정하다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
