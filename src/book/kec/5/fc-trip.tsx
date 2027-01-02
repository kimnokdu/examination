import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { FAULTS, type Fault } from './gen.math';

type State = 'normal' | Fault;
const STATES: { value: State; label: string }[] = [
  { value: 'normal', label: '정상' }, { value: 'over', label: '과전류' }, { value: 'volt', label: '전압·농도' },
  { value: 'heat', label: '온도' }, { value: 'burner', label: '개질기 버너' }, { value: 'fan', label: '환기장치' },
];

function Drawing({ clock, trip }: { clock: Clock; trip: boolean }) {
  const t = useTime(clock);
  /** 밸브: 열리면 속이 비고, 닫히면 채운다. v 면 세로 관에 놓는다 */
  const valve = (cx: number, cy: number, shut: boolean, v = false) => (
    <path d={v ? `M${cx - 8} ${cy - 11}H${cx + 8}L${cx - 8} ${cy + 11}H${cx + 8}Z` : `M${cx - 11} ${cy - 8}V${cy + 8}L${cx + 11} ${cy - 8}V${cy + 8}Z`} fill={shut ? 'var(--muted)' : 'var(--surface)'} stroke="var(--text)" strokeWidth={2} strokeLinejoin="round" />
  );
  return (
    <svg className="viz-svg" viewBox="0 0 360 156" role="img" aria-label={trip ? '전로와 연료가스 공급을 차단하고 연료전지 안의 연료가스를 내보낸다' : '연료가스가 들어오고 전기가 전로로 나간다'}>
      <rect x={140} y={70} width={82} height={56} rx={5} fill="var(--surface)" stroke={trip ? 'var(--bad)' : 'var(--text)'} strokeWidth={trip ? 3 : 2} />
      <text x={181} y={103} fontSize="13" textAnchor="middle" fill="var(--text)">연료전지</text>
      <path d="M14 98H140M222 98H264M288 98H346M181 70V14" stroke="var(--text)" strokeWidth={2} fill="none" />
      {!trip && <Flow d="M14 98H140" at={t * 36} gap={18} r={3} />}
      {!trip && <Flow d="M222 98H346" at={t * 36} gap={18} r={3} />}
      {trip && <Flow d="M181 70V14" at={t * 36} gap={14} r={3} />}
      {valve(82, 98, trip)}
      {valve(181, 40, !trip, true)}
      <g fill="none" stroke="var(--text)" strokeWidth={2}>
        <circle cx={264} cy={98} r={3} /><circle cx={288} cy={98} r={3} />
        <path d={trip ? 'M266 96L282 81' : 'M267 98H285'} />
      </g>
      <text x={14} y={124} fontSize="12" fill="var(--text)">연료가스</text>
      <text x={82} y={148} fontSize="12" textAnchor="middle" fill={trip ? 'var(--bad)' : 'var(--text)'}>{trip ? '공급 차단' : '공급 밸브'}</text>
      <text x={346} y={124} fontSize="12" textAnchor="end" fill="var(--text)">전로</text>
      <text x={276} y={148} fontSize="12" textAnchor="middle" fill={trip ? 'var(--bad)' : 'var(--text)'}>{trip ? '전로 차단' : '차단기'}</text>
      <text x={200} y={24} fontSize="12" fill={trip ? 'var(--bad)' : 'var(--muted)'}>{trip ? '연료가스 배출' : '배출 닫힘'}</text>
    </svg>
  );
}

/** 연료전지에 이상이 생기면 전기의 길, 연료가 들어오는 길을 함께 끊고 안에 남은 연료가스를 빼낸다 */
export default function FcTrip() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [state, setState] = useState<State>('normal');
  const trip = state !== 'normal';
  return (
    <FigFrame title="이상이 생긴 연료전지" host={host}>
      {() => (
        <div className="fig-body">
          <Drawing clock={clock} trip={trip} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="흐름" />
          <Seg label="상태" options={STATES} value={state} onChange={setState} />
          <p className="fig-note" style={{ minHeight: '6.8em' }}>{trip ? `${FAULTS[state]}. 세 가지를 모두 자동으로 한다.` : '정상 운전이다. 위 단추로 이상을 골라 보자.'}</p>
          <p className="fig-note">KEC 542.3.2. 밸브는 속이 차면 닫힌 것이다. 밸브와 차단기의 수와 자리는 개념을 보이기 위한 것이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
