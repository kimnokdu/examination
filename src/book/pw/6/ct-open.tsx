import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { ctWave } from './relay.math';

const TAU = 2 * Math.PI;
/** 시간 막대 한 바퀴(초): 교류 두 주기 */
const PERIOD = 8;
const STATES = [{ value: false, label: '계전기를 이은 상태' }, { value: true, label: '2차를 연 상태' }];
const ROWS = [
  { name: '1차 전류', y: 46, color: 'var(--flow)' },
  { name: '철심의 자속', y: 116, color: 'var(--ph-b)' },
  { name: '2차 전압', y: 190, color: 'var(--text)' },
];
const scale = (y: number, peak: number) => makeScale({ x0: 14, x1: 346, y0: y - 28, y1: y + 28 }, [0, 2 * TAU], [-peak, peak]);
const SCALES = [scale(ROWS[0].y, 1.2), scale(ROWS[1].y, 1.15), scale(ROWS[2].y, 11)];

function Waves({ clock, open }: { clock: Clock; open: boolean }) {
  useTime(clock);
  const a = clock.phase * 2 * TAU;
  const f = [(x: number) => Math.sin(x), (x: number) => ctWave(x, open).flux, (x: number) => ctWave(x, open).volt];
  return (
    <svg className="viz-svg" viewBox="0 0 360 222" role="img" aria-label="1차 전류, 철심의 자속, 2차 전압의 파형">
      {ROWS.map((r, i) => (
        <g key={r.name}>
          <line x1={14} y1={r.y} x2={346} y2={r.y} stroke="var(--line)" />
          <path d={SCALES[i].path(f[i], 0, 2 * TAU, 600)} fill="none" stroke={r.color} strokeWidth={2.2} />
          <circle cx={SCALES[i].x(a)} cy={SCALES[i].y(f[i](a))} r={4} fill={r.color} />
          <text x={14} y={[14, 84, 156][i]} fontSize="12" fill={r.color}>{r.name}</text>
        </g>
      ))}
    </svg>
  );
}

/** 2차를 열면 1차 전류가 모두 철심을 자화해 자속이 포화하고, 자속이 뒤집히는 순간마다 높은 전압이 솟는다 */
export default function CtOpen() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [open, setOpen] = useState(false);
  return (
    <FigFrame title="변류기 2차를 열면" host={host}>
      {() => (
        <>
          <Waves clock={clock} open={open} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 720)}°`} label="위상" />
            <Seg label="2차의 상태" options={STATES} value={open} onChange={setOpen} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>
              {open ? '1차 전류를 맞받을 2차 전류가 없다. 자속이 포화해 네모꼴이 되고, 자속이 뒤집히는 짧은 순간에 전압이 뾰족하게 솟는다.'
                : '2차 전류가 1차의 기자력을 거의 지운다. 남은 작은 자속이 작은 전압을 만든다.'}
            </p>
            <p className="fig-note">두 상태의 세로 눈금은 같다. 크기의 비는 변류기마다 다르다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
