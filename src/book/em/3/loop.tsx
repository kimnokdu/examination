import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { EC, drive, flux, remnant, type Matter } from './loop.math';

const KINDS = [{ value: 'ferro', label: '강유전체' }, { value: 'plain', label: '보통 유전체' }] as const;
const num = (v: number) => (Math.round(v * 100) / 100 + 0).toFixed(2).replace('-', '−');

/** 강유전체는 전계를 0으로 돌려도 분극이 남고, 가는 길과 오는 길이 달라 고리가 된다 */
export default function Loop() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  useTime(clock);
  const [matter, setMatter] = useState<Matter>('ferro');
  const { E, up } = drive(clock.phase);
  const D = flux(matter, E, up);
  const s = makeScale({ x0: 36, x1: 344, y0: 24, y1: 196 }, [-1, 1], [-1.15, 1.15]);
  const ferro = matter === 'ferro';
  return (
    <FigFrame title="전기이력" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="물질" options={KINDS} value={matter} onChange={setMatter} />
          <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="전계를 앞뒤로 바꿀 때의 전속밀도. 강유전체는 고리, 보통 유전체는 직선">
            <Axes s={s} xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xLabel="전계 E" yLabel="전속밀도 D" />
            <path d={s.path((x) => flux(matter, x, true))} fill="none" stroke="var(--ph-a)" strokeWidth={2.4} />
            <path d={s.path((x) => flux(matter, x, false))} fill="none" stroke="var(--ph-a)" strokeWidth={2.4} />
            {ferro && (
              <g fontSize="12" fill="var(--text)">
                <circle cx={s.x(0)} cy={s.y(remnant)} r={4} />
                {/* 위 가지의 잔류분극을 지우는 것은 반대쪽의 전계다 */}
                <circle cx={s.x(-EC)} cy={s.y(0)} r={4} />
                <text x={s.x(0) - 8} y={s.y(remnant) - 6} textAnchor="end">잔류분극</text>
                <text x={s.x(-EC) - 8} y={s.y(0) - 6} textAnchor="end">항전계</text>
              </g>
            )}
            <circle cx={s.x(E)} cy={s.y(D)} r={6} fill="var(--accent)" />
            <text x={344} y={15} fontSize="12" textAnchor="end" fill="var(--accent)">{`E ${num(E)}  D ${num(D)}`}</text>
          </svg>
          <TimeBar clock={clock} label="전계를 바꾸는 때" format={(q) => (drive(q).up ? '+쪽으로' : '−쪽으로')} />
          <p className="fig-note">
            {ferro
              ? '전계를 +쪽으로 바꿀 때는 아래 가지, −쪽으로는 위 가지를 따라간다. 전계가 0이어도 분극이 남는다.'
              : '가는 길과 오는 길이 같은 직선이다. 전계가 0이면 분극도 0이라 아무것도 남지 않는다.'}
            {' '}값은 모양을 보이는 모형이다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
