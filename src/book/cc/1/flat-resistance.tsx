import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { balanced } from './image-port.math';

/** 두 가지의 리액턴스가 반대로 변해도 입력 저항은 일정하다. */
export default function FlatResistance() {
  const [w, set] = useState(100);
  const { xl, xc, z } = balanced(w);
  return (
    <FigFrame title="서로 짝이 되는 두 가지">
      {() => (
        <>
          <svg
            className="viz-svg"
            viewBox="0 0 360 208"
            role="img"
            aria-label="저항과 코일의 직렬 가지에 저항과 콘덴서의 직렬 가지를 병렬로 접속"
          >
            <Wire
              pts={[
                [20, 92],
                [80, 92],
                [80, 48],
                [110, 48],
              ]}
            />
            <Wire
              pts={[
                [80, 92],
                [80, 136],
                [110, 136],
              ]}
            />
            <Wire
              pts={[
                [250, 48],
                [280, 48],
                [280, 136],
                [250, 136],
              ]}
            />
            <Wire
              pts={[
                [280, 92],
                [340, 92],
              ]}
            />
            {[48, 136].map((y) => (
              <Sym key={y} x={110} y={y} kind="R" len={70} label="10 Ω" />
            ))}
            <Sym kind="L" x={180} y={48} len={70} label="0.1 H" ly={24} color="var(--ph-a)" />
            <Sym kind="C" x={180} y={136} len={70} label="1 mF" color="var(--ph-b)" />
            <Txt x={215} y={75} color="var(--ph-a)">
              {'j' + xl.toFixed(1) + ' Ω'}
            </Txt>
            <Txt x={215} y={168} color="var(--ph-b)">
              {'−j' + (-xc).toFixed(2) + ' Ω'}
            </Txt>
            <Txt x={180} y={197}>
              {'입력 ' + z.re.toFixed(1) + ' Ω'}
            </Txt>
          </svg>
          <div className="fig-body">
            <Slider label="각주파수" min={20} max={500} step={10} value={w} onChange={set} format={(u) => u + ' rad/s'} />
            <p className="fig-note">아래에 적은 소자 임피던스는 반올림했다. 코일과 콘덴서의 임피던스를 곱하면 100 Ω²이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
