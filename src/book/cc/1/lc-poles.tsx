import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { reactance } from './image-port.math';
const s = makeScale({ x0: 42, x1: 340, y0: 92, y1: 250 }, [0, 3], [-4, 4]);

/** 주파수를 올리면 영점은 축을 가로지르고 극점은 위아래로 갈라진다. */
export default function LcPoles() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  useTime(clock);
  const [series, set] = useState(true);
  const w = Math.round(clock.phase * 300) / 100;
  const x = reactance(w, series);
  return (
    <FigFrame title="LC의 리액턴스 곡선" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 286" role="img" aria-label="LC 회로와 각주파수에 따른 리액턴스">
            {series ? (
              <>
                <Sym kind="L" x={100} y={42} len={80} label="1 H" ly={21} color="var(--ph-a)" />
                <Sym kind="C" x={180} y={42} len={80} label="1 F" color="var(--ph-b)" />
              </>
            ) : (
              <>
                <Wire
                  pts={[
                    [100, 38],
                    [142, 38],
                    [142, 15],
                    [218, 15],
                    [218, 38],
                    [260, 38],
                  ]}
                />
                <Wire
                  pts={[
                    [142, 38],
                    [142, 61],
                    [218, 61],
                    [218, 38],
                  ]}
                />
                <rect x={150} y={12} width={60} height={53} fill="var(--surface)" />
                <Sym kind="L" x={150} y={15} len={60} label="1 H" lx={117} ly={20} color="var(--ph-a)" />
                <Sym kind="C" x={150} y={61} len={60} label="1 F" lx={242} ly={66} color="var(--ph-b)" />
              </>
            )}
            <Axes s={s} xTicks={[0, 1, 2, 3]} yTicks={[-4, -2, 0, 2, 4]} xLabel="ω [rad/s]" yLabel="X [Ω]" />
            <Wire
              pts={[
                [42, s.y(0)],
                [340, s.y(0)],
              ]}
              color="var(--muted)"
            />
            <path d={s.path((u) => reactance(u, series), 0, 3, 600)} fill="none" stroke="var(--text)" strokeWidth={2} />
            <line x1={s.x(w)} x2={s.x(w)} y1={92} y2={250} stroke="var(--accent)" strokeDasharray="4 3" />
            <circle cx={s.x(series ? 1 : 0)} cy={s.y(0)} r={6} stroke="var(--ph-b)" strokeWidth={3} fill="var(--surface)" />
            <line
              x1={s.x(series ? 0 : 1)}
              x2={s.x(series ? 0 : 1)}
              y1={92}
              y2={250}
              stroke="var(--ph-a)"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
            {Math.abs(x) <= 4 && <circle cx={s.x(w)} cy={s.y(x)} r={4} fill="var(--accent)" />}
          </svg>
          <div className="fig-body">
            <TimeBar clock={clock} label="각주파수" format={() => w.toFixed(2) + ' rad/s'} />
            <Seg
              label="접속"
              options={[
                { value: true, label: '직렬' },
                { value: false, label: '병렬' },
              ]}
              value={series}
              onChange={set}
            />
            <p className="fig-note">
              빈 원은 영점, 굵은 점선은 극점이다. 가는 점선이 한 번 훑는 동안 각주파수를 올린다.{' '}
              {Number.isFinite(x) ? 'X = ' + x.toFixed(2).replace('-', '−') + ' Ω' : '극점에서 크기가 무한히 커진다.'}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
