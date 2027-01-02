import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { sumKind } from './chain.math';

/** 양쪽에서 각각 무엇이 공통인지에 따라 더할 행렬이 정해진다. */
export default function PortSums() {
  const [l, left] = useState(true);
  const [r, right] = useState(false);
  const options = [
    { value: true, label: '직렬' },
    { value: false, label: '병렬' },
  ];
  return (
    <FigFrame title="두 망의 입력끼리, 출력끼리">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 245" role="img" aria-label="입력과 출력의 직렬 및 병렬 배선">
            {[l, r].map((series, i) => {
              const x = (n: number) => (i ? 360 - n : n);
              return (
                <g key={i}>
                  <Txt x={x(72)} y={20}>
                    {(i ? '출력 ' : '입력 ') + (series ? '직렬' : '병렬')}
                  </Txt>
                  <Wire
                    pts={[
                      [x(18), 50],
                      [x(130), 50],
                    ]}
                  />
                  <Wire
                    pts={[
                      [x(18), 202],
                      [x(130), 202],
                    ]}
                  />
                  {series ? (
                    <Wire
                      pts={[
                        [x(130), 94],
                        [x(78), 94],
                        [x(78), 158],
                        [x(130), 158],
                      ]}
                    />
                  ) : (
                    <>
                      <Wire
                        pts={[
                          [x(54), 50],
                          [x(54), 158],
                          [x(130), 158],
                        ]}
                      />
                      <path
                        d={i ? 'M230 94H278V154M278 162V202' : 'M130 94H82V154M82 162V202'}
                        stroke="currentColor"
                        strokeWidth={1.5}
                        fill="none"
                      />
                      {[50, 202].map((y, k) => (
                        <circle key={y} cx={x(k ? 82 : 54)} cy={y} r={3} fill="currentColor" />
                      ))}
                    </>
                  )}
                  <Txt x={x(72)} y={235}>
                    {series ? '전류 공통' : '전압 공통'}
                  </Txt>
                </g>
              );
            })}
            {['var(--ph-a)', 'var(--ph-b)'].map((color, i) => (
              <g key={color}>
                <rect x={130} y={36 + 108 * i} width={100} height={72} rx={8} stroke={color} fill="none" strokeWidth={2} />
                <Txt x={180} y={76 + 108 * i} color={color}>
                  {i ? '망 나' : '망 가'}
                </Txt>
              </g>
            ))}
          </svg>
          <div className="fig-body">
            <Seg label="입력" options={options.map((o) => ({ ...o, label: '입력 ' + o.label }))} value={l} onChange={left} />
            <Seg label="출력" options={options.map((o) => ({ ...o, label: '출력 ' + o.label }))} value={r} onChange={right} />
            <p className="fig-note">두 망의 {sumKind(l, r)} 행렬을 더한다. 한 선이 끊겨 보이는 교차점은 이어지지 않는다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
