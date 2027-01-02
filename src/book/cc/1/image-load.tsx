import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { termination } from './image-port.math';

/** 영상 종단은 반대편 영상값을 보이고 반복 종단은 자신의 값을 보인다. */
export default function ImageLoad() {
  const [mode, set] = useState('image');
  const { input, load, reverse } = termination(mode);
  const x = reverse ? 90 : 208;
  return (
    <FigFrame title="같은 망을 어느 쪽에서 볼까">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 199" role="img" aria-label="왼쪽에서 본 저항과 오른쪽 종단 저항">
            <Wire
              pts={[
                [30, 65],
                [120, 65],
              ]}
            />
            <Wire
              pts={[
                [180, 65],
                [300, 65],
              ]}
            />
            <Wire
              pts={[
                [30, 145],
                [300, 145],
              ]}
            />
            <Sym kind="R" x={120} y={65} len={60} label="8 Ω" color="var(--ph-a)" />
            <Sym kind="R" x={x} y={65} rot={90} len={80} label="9 Ω" color="var(--ph-b)" />
            <Sym kind="Z" x={300} y={65} rot={90} len={80} color="var(--ph-c)" />
            <Txt x={47} y={31}>
              {reverse ? '2번' : '1번'}
            </Txt>
            <Txt x={254} y={31}>
              {reverse ? '1번' : '2번'}
            </Txt>
            <Txt x={76} y={177}>
              {'입력 ' + input.toFixed(2) + ' Ω'}
            </Txt>
            <Txt x={281} y={177} color="var(--ph-c)">
              {'종단 ' + load.toFixed(2) + ' Ω'}
            </Txt>
          </svg>
          <div className="fig-body">
            <Seg
              label="종단 조건"
              options={[
                { value: 'image', label: '영상' },
                { value: 'back', label: '영상 반대쪽' },
                { value: 'repeat', label: '반복' },
              ]}
              value={mode}
              onChange={set}
            />
            <p className="fig-note">왼쪽에서 본다. 반대쪽을 고르면 망을 뒤집고 원래의 입력값으로 끝을 막는다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
