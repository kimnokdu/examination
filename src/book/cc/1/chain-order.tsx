import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { chain } from './chain.math';

/** 직렬 저항 앞에서 전류가 갈라지면 그 저항의 전압 강하가 작아진다. */
export default function ChainOrder() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  useTime(clock);
  const [first, set] = useState(true);
  const [r, change] = useState(4);
  const { a, b, c, d, v, input } = chain(r, first, clock.phase);
  const x = first ? 218 : 78;
  return (
    <FigFrame title="같은 출력을 내는 두 접속" host={host}>
      {() => (
        <>
          <svg
            className="viz-svg"
            viewBox="0 0 360 224"
            role="img"
            aria-label="직렬 저항과 병렬 저항의 순서에 따른 양단 순시 전압"
          >
            <Wire
              pts={[
                [30, 38],
                [118, 38],
              ]}
            />
            <Wire
              pts={[
                [178, 38],
                [310, 38],
              ]}
            />
            <Wire
              pts={[
                [30, 110],
                [310, 110],
              ]}
            />
            <Sym kind="R" x={118} y={38} len={60} label={r + ' Ω'} color="var(--ph-a)" />
            <Sym kind="R" x={x} y={38} rot={90} len={72} label="4 Ω" color="var(--ph-b)" />
            <Sym kind="R" x={310} y={38} rot={90} len={72} label="4 Ω" color="var(--ph-c)" />
            <Txt x={310} y={22} color="var(--ph-c)">
              부하
            </Txt>
            <Txt x={30} y={75}>
              입력
            </Txt>
            <Wire
              pts={[
                [180, 138],
                [180, 215],
              ]}
              color="var(--muted)"
            />
            {[input, v].map((u, i) => (
              <g key={i}>
                <rect
                  x={180 + Math.min(0, u * 6)}
                  y={146 + i * 42}
                  width={Math.abs(u * 6)}
                  height={14}
                  fill={i ? 'var(--ph-c)' : 'var(--text)'}
                />
                <Txt x={28} y={158 + i * 42} color={i ? 'var(--ph-c)' : 'var(--text)'}>
                  {i ? '출력' : '입력'}
                </Txt>
              </g>
            ))}
            <Txt x={60} y={132}>
              −20 V
            </Txt>
            <Txt x={180} y={132}>
              0
            </Txt>
            <Txt x={300} y={132}>
              20 V
            </Txt>
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} label="위상" format={(q) => Math.round(360 * q) + '°'} />
            <Seg
              label="앞에서부터"
              options={[
                { value: true, label: '직렬 먼저' },
                { value: false, label: '병렬 먼저' },
              ]}
              value={first}
              onChange={set}
            />
            <Slider label="직렬 저항" min={1} max={8} step={1} value={r} onChange={change} format={(n) => n + ' Ω'} />
            <p className="fig-note">
              A = {a}, B = {b} Ω, C = {c} S, D = {d}
              <br />
              오른쪽 부하는 정수에서 뺀다. 출력 최댓값은 4 V로 고정했다. 한 주기를 6초로 늘렸다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
