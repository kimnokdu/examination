import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';

/** T와 π의 가운데 소자는 각각 C와 B를 바로 정한다. */
export default function PortArms() {
  const [tee, set] = useState(true);
  return (
    <FigFrame title="가운데 가지로 읽는 정수">
      {() => (
        <>
          <svg
            className="viz-svg"
            viewBox="0 0 360 180"
            role="img"
            aria-label="왼쪽에서 들어오고 오른쪽으로 나가는 전류와 세 임피던스"
          >
            <Wire
              pts={[
                [25, 62],
                [85, 62],
              ]}
            />
            <Wire
              pts={[
                [275, 62],
                [335, 62],
              ]}
            />
            <Wire
              pts={[
                [25, 142],
                [335, 142],
              ]}
            />
            {tee ? (
              <>
                <Sym kind="Z" x={85} y={62} len={95} label="Z_1" color="var(--ph-a)" />
                <Sym kind="Z" x={180} y={62} len={95} label="Z_2" color="var(--ph-c)" />
                <Sym kind="Z" x={180} y={62} len={80} rot={90} label="Y = C" color="var(--ph-b)" />
              </>
            ) : (
              <>
                <Wire
                  pts={[
                    [85, 62],
                    [135, 62],
                  ]}
                />
                <Wire
                  pts={[
                    [225, 62],
                    [275, 62],
                  ]}
                />
                <Sym kind="Z" x={135} y={62} len={90} label="Z = B" color="var(--ph-b)" />
                <Sym kind="Z" x={85} y={62} len={80} rot={90} label="Y_1" color="var(--ph-a)" />
                <Sym kind="Z" x={275} y={62} len={80} rot={90} label="Y_2" color="var(--ph-c)" lx={255} anchor="end" />
              </>
            )}
            {[45, 300].map((x, i) => (
              <g key={x}>
                <path d={`M${x} 56L${x + 12} 62L${x} 68Z`} fill="var(--flow)" />
                <Txt x={x + 5} y={42} color="var(--flow)">
                  {i ? 'I_o' : 'I_1'}
                </Txt>
                <Txt x={i ? 335 : 25} y={106}>
                  {i ? 'V_2' : 'V_1'}
                </Txt>
                <Txt x={i ? 317 : 43} y={169}>
                  {i ? '2번 출력' : '1번 입력'}
                </Txt>
              </g>
            ))}
          </svg>
          <div className="fig-body">
            <Seg
              label="모양"
              options={[
                { value: true, label: 'T형' },
                { value: false, label: 'π형' },
              ]}
              value={tee}
              onChange={set}
            />
            <p className="fig-note">
              화살촉은 전류 기준 방향이다.{' '}
              {tee
                ? '출력을 열면 입력 전류가 모두 가운데로 내려간다.'
                : '출력을 단락하면 오른쪽 병렬 가지에는 전류가 흐르지 않는다.'}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
