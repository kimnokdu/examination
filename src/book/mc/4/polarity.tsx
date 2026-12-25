import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Round, Wire } from '../../../visuals/common/symbols';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';

const [V1, V2] = [220, 20];
/** 전압 1 V 의 길이 */
const K = 0.75;

/** 코일 하나: 위 (x, 40) 에서 아래 (x, 160) */
const coil = (x: number, side: 1 | -1) => `M${x} 40V58${[0, 1, 2, 3].map((i) => `A10.5 10.5 0 0 ${side > 0 ? 1 : 0} ${x} ${58 + 21 * (i + 1)}`).join('')}V160`;

/** 2차의 단자 위치가 바뀌면 두 전압의 방향이 어떻게 되고 전압계가 무엇을 읽는가 */
export default function Polarity() {
  const [kind, setKind] = useState<'sub' | 'add'>('sub');
  const sub = kind === 'sub';
  const [uy, vy] = sub ? [40, 160] : [160, 40];
  const read = sub ? V1 - V2 : V1 + V2;
  const top = 250;
  return (
    <FigFrame title="감극성과 가극성">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 290" role="img" aria-label="1차와 2차 권선의 한 끝을 서로 잇고 남은 두 끝 사이에 전압계를 단 극성 시험 회로와 전압 화살표">
            <path d={coil(120, 1)} fill="none" stroke="var(--m-copper)" strokeWidth={2.4} />
            <path d={coil(220, -1)} fill="none" stroke="var(--m-copper)" strokeWidth={2.4} />
            <path d="M165 45V155M175 45V155" stroke="var(--muted)" strokeWidth={3} />
            <Wire pts={[[120, 40], [52, 40], [52, 85]]} />
            <Wire pts={[[120, 160], [52, 160], [52, 115]]} />
            <Wire pts={sub ? [[120, 40], [120, 18], [220, 18], [220, 40]] : [[120, 40], [120, 18], [284, 18], [284, 160], [220, 160]]} />
            <Wire pts={[[120, 160], [120, 192], [165, 192]]} />
            <Wire pts={sub ? [[195, 192], [220, 192], [220, 160]] : [[195, 192], [312, 192], [312, 40], [220, 40]]} />
            <Round x={52} y={100} r={15} mark="~" />
            <Round x={180} y={192} r={15} mark="V" />
            <Nodes at={[[120, 40], [120, 160], [220, 40], [220, 160]]} />
            <text x={112} y={34} fontSize="13" textAnchor="end">U</text>
            <text x={112} y={176} fontSize="13" textAnchor="end">V</text>
            <text x={228} y={uy === 40 ? 34 : 176} fontSize="13">u</text>
            <text x={228} y={vy === 40 ? 34 : 176} fontSize="13">v</text>
            <Arrow x1={98} y1={150} x2={98} y2={50} color="var(--accent)" width={2.4} />
            <text x={91} y={104} fontSize="13" textAnchor="end" fill="var(--accent)">{svgSub('V_1')}</text>
            <Arrow x1={244} y1={sub ? 118 : 82} x2={244} y2={sub ? 82 : 118} color="var(--ph-c)" width={2.4} />
            <text x={251} y={104} fontSize="13" fill="var(--ph-c)">{svgSub('V_2')}</text>
            <text x={180} y={224} fontSize="14" textAnchor="middle">{`전압계 ${read} V`}</text>
            <Arrow x1={70} y1={top} x2={70 + V1 * K} y2={top} color="var(--accent)" width={3} />
            <text x={62} y={top + 4} fontSize="12" textAnchor="end" fill="var(--accent)">{svgSub('V_1')}</text>
            <Arrow x1={70 + V1 * K} y1={top + 14} x2={70 + (sub ? V1 - V2 : V1 + V2) * K} y2={top + 14} color="var(--ph-c)" width={3} head={7} />
            <text x={62} y={top + 18} fontSize="12" textAnchor="end" fill="var(--ph-c)">{svgSub(sub ? '−V_2' : '+V_2')}</text>
            <Arrow x1={70} y1={top + 28} x2={70 + read * K} y2={top + 28} color="var(--text)" width={3} />
            <text x={62} y={top + 32} fontSize="12" textAnchor="end">{`${read} V`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="극성" options={[{ value: 'sub', label: '감극성' }, { value: 'add', label: '가극성' }]} value={kind} onChange={setKind} />
            <p className="fig-note">1차에 {V1} V를 걸면 2차에 {V2} V가 생기는 변압기다. U와 u를 잇고 V와 v 사이를 잰다. {sub ? 'u가 U와 같은 쪽에 있다. 두 전압의 방향이 같아 전압계는 둘의 차를 읽는다.' : 'u가 U의 대각선 쪽에 있다. 두 전압의 방향이 반대로 놓여 전압계는 둘의 합을 읽는다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
