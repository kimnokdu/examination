import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { FigFrame } from '../../FigFrame';
import { PATH, PATH_KNOTS, PATH_PERIOD, pathState, warp } from './relay.math';
const Y = 58;

function Drawing({ clock }: { clock: Clock }) {
  useTime(clock);
  const t = warp(clock.phase, PATH_KNOTS);
  const s = pathState(t);
  const flowing = !s.open;
  const at = (clock.phase * PATH_PERIOD) * (s.fault ? 60 : 24);
  const line = (d: string, on = false) => <path d={d} fill="none" stroke="var(--text)" strokeWidth={on ? 3 : 1.5} />;
  return (
      <svg className="viz-svg" viewBox="0 0 360 232" role="img" aria-label="선로의 변류기에서 과전류 계전기를 거쳐 차단기의 트립코일까지 이어지는 회로">
        {/* 주회로 */}
        {line(`M18 ${Y} H76`, flowing)}
        <line x1={18} y1={Y - 26} x2={18} y2={Y + 26} stroke="var(--text)" strokeWidth={5} />
        {flowing && <Flow d={`M18 ${Y} H${s.fault ? 318 : 346}`} at={at} r={s.fault ? 4 : 2.6} />}
        <rect x={76} y={Y - 14} width={28} height={28} fill={s.open ? 'var(--surface)' : 'var(--text)'} stroke="var(--text)" strokeWidth={1.8} />
        {line(`M104 ${Y} H346`, flowing)}
        <circle cx={160} cy={Y} r={13} fill="none" stroke="var(--text)" strokeWidth={1.8} />
        <text x={160} y={Y - 21} fontSize="12" textAnchor="middle">{`CT ${PATH.ctLabel}`}</text>
        <text x={90} y={Y - 21} fontSize="12" textAnchor="middle">{s.open ? '차단기 열림' : '차단기'}</text>
        <text x={248} y={Y - 12} fontSize="12" textAnchor="middle" fill="var(--flow)">{`1차 ${s.i1} A`}</text>
        {s.fault && <path d={`M322 ${Y - 22} L312 ${Y + 2} H322 L313 ${Y + 24}`} fill="none" stroke="var(--bad)" strokeWidth={2.6} />}
        {s.fault && <text x={318} y={Y + 40} fontSize="12" textAnchor="middle" fill="var(--bad)">고장</text>}
        {/* CT 2차와 계전기 */}
        {line('M153 69 V150 H176 M167 69 V118 H212 V150 H198', flowing)}
        {flowing && <Flow d="M153 69 V150 H176" at={at} r={s.fault ? 4 : 2.6} />}
        <rect x={140} y={150} width={94} height={44} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={s.progress > 0 ? 3 : 1.6} />
        <path d="M176 150 V158 M198 150 V158" stroke="var(--text)" strokeWidth={1.4} />
        <text x={187} y={172} fontSize="12" textAnchor="middle">과전류 계전기</text>
        <rect x={150} y={179} width={74} height={9} fill="none" stroke="var(--muted)" />
        <rect x={150} y={179} width={74 * s.progress} height={9} fill="var(--text)" />
        <text x={187} y={212} fontSize="12" textAnchor="middle" fill="var(--flow)">{`2차 ${s.i2} A`}</text>
        <text x={187} y={228} fontSize="12" textAnchor="middle">{`탭 ${PATH.tap} A`}</text>
        {/* 트립 회로: 직류 전원 → 계전기 접점 → 트립코일 */}
        {line('M90 116 V104 H38 V130 M38 148 V176 H70 M90 176 H90 V140', s.coil)}
        {s.contact ? line('M70 176 H90', true) : line('M70 176 L86 164', false)}
        <circle cx={70} cy={176} r={3} fill="var(--text)" />
        <circle cx={90} cy={176} r={3} fill="var(--text)" />
        {s.coil && <Flow d="M38 130 V104 H90 V116 M90 140 V176 H38 V148" at={at} />}
        <rect x={74} y={116} width={32} height={24} fill="var(--surface)" stroke="var(--text)" strokeWidth={s.coil ? 3 : 1.6} />
        <text x={90} y={132} fontSize="12" textAnchor="middle">TC</text>
        <path d="M28 130 H48 M33 136 H43 M28 142 H48 M33 148 H43" stroke="var(--text)" strokeWidth={1.6} />
        <text x={38} y={94} fontSize="12" textAnchor="middle">직류</text>
        <text x={80} y={196} fontSize="12" textAnchor="middle">{s.contact ? '접점 닫힘' : '접점'}</text>
        <path d={`M90 ${Y + 14} V104`} fill="none" stroke="var(--muted)" strokeDasharray="3 3" />
        <text x={96} y={90} fontSize="12" fill="var(--muted)">걸쇠</text>
      </svg>
  );
}

function State({ clock }: { clock: Clock }) {
  useTime(clock);
  const s = pathState(warp(clock.phase, PATH_KNOTS));
  return (
    <p className="fig-note" style={{ minHeight: '4.8em' }}>
      {!s.fault ? '평상시다. 2차 전류가 탭 값보다 작아 계전기는 가만히 있다.'
        : s.open ? '차단기가 열려 고장전류가 끊겼다. 계전기의 접점은 돌아가고 트립코일의 전류도 끊긴다.'
          : s.contact ? '접점이 닫혀 직류가 트립코일(TC)에 흐른다. 코일이 차단기의 걸쇠를 푼다.'
            : '2차 전류가 탭의 5배다. 계전기 안의 원판이 접점 쪽으로 간다. 네모 속 막대가 간 몫이다.'}
    </p>
  );
}

/** 고장 신호는 변류기, 계전기 접점, 트립코일을 차례로 거쳐 차단기를 연다 */
export default function TripPath() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PATH_PERIOD, host);
  return (
    <FigFrame title="고장에서 차단까지" host={host}>
      {() => (
        <>
          <Drawing clock={clock} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${warp(q, PATH_KNOTS).toFixed(2)}초`} />
            <State clock={clock} />
            <p className="fig-note">시간은 실제 값이다. 접점이 닫혀 있는 짧은 구간은 천천히 보인다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
