import { useRef, useState } from 'react';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Ground, Round } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';

const TARGETS = [
  { value: 'cable', label: '다심 케이블', note: '① 심선과 대지 사이, ② 심선 상호 간에 10분간 가한다.' },
  { value: 'transformer', label: '변압기', note: '시험하는 권선과 [다른 권선·철심·외함] 사이에 가한다.' },
  { value: 'rotating', label: '회전기', note: '발전기·전동기는 권선과 대지 사이에 가한다.' },
  { value: 'rectifier', label: '정류기', note: '60 kV 이하는 충전부분과 외함 사이에 가한다.' },
] as const;
type Target = (typeof TARGETS)[number]['value'];

/** 시험전압 한쪽은 '전압이 걸리는 도체'에, 다른 쪽은 '그것과 절연되어 있어야 할 것'에 잇는다는 것을 알게 된다 */
export default function TestSetup() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  const t = useTime(clock);
  const [target, setTarget] = useState<Target>('cable');
  const minutes = clock.phase * 10;
  // 교류라 새는 전류는 앞뒤로 흔들린다
  const at = Math.sin(t * 2 * Math.PI * 0.8) * 14;
  const note = TARGETS.find((x) => x.value === target)!.note;
  return (
    <FigFrame title="어디와 어디 사이에 거는가" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 224" role="img" aria-label="시험전압을 거는 두 곳">
            <Round x={52} y={96} r={22} mark="~" />
            <text x={52} y={62} fontSize="12" textAnchor="middle">시험전압</text>
            <path d="M52 118 V172 H330" fill="none" stroke="var(--text)" strokeWidth={1.8} />
            <Ground x={190} y={172} />
            <Flow d="M74 96 H150" at={at} />
            <Flow d="M270 172 H214" at={at} />

            {target === 'cable' && (
              <g>
                <path d="M74 96 H190" fill="none" stroke="var(--accent)" strokeWidth={2.4} />
                <circle cx={226} cy={92} r={52} fill="none" stroke="var(--muted)" strokeWidth={7} />
                {[[210, 92], [244, 70], [244, 114]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={13} fill={i === 0 ? 'var(--accent)' : 'none'} stroke="var(--m-copper)" strokeWidth={4} />)}
                <path d="M190 96 L196 92" fill="none" stroke="var(--accent)" strokeWidth={2.4} />
                <path d="M278 92 H330 V172" fill="none" stroke="var(--text)" strokeWidth={1.8} />
                <path d="M220 84 L235 74" fill="none" stroke="var(--text)" strokeWidth={2} strokeDasharray="4 3" />
                <text x={166} y={84} fontSize="12" textAnchor="end" fill="var(--accent)">① 심선</text>
                <text x={224} y={65} fontSize="12" textAnchor="end" fill="var(--text)">②</text>
                <text x={284} y={50} fontSize="12" fill="var(--muted)">금속 외장</text>
              </g>
            )}
            {target === 'transformer' && (
              <g>
                <rect x={136} y={28} width={190} height={124} rx={8} fill="none" stroke="var(--muted)" strokeWidth={3} />
                <rect x={172} y={58} width={118} height={74} fill="none" stroke="var(--m-iron)" strokeWidth={10} />
                {[74, 87, 100, 113].map((y) => <ellipse key={y} cx={172} cy={y} rx={16} ry={6} fill="none" stroke="var(--accent)" strokeWidth={3} />)}
                {[74, 87, 100, 113].map((y) => <ellipse key={y} cx={290} cy={y} rx={16} ry={6} fill="none" stroke="var(--m-copper)" strokeWidth={3} />)}
                <path d="M74 96 H156" fill="none" stroke="var(--accent)" strokeWidth={2.4} />
                <path d="M306 96 H342 V172 H330 M231 132 V172 M326 130 H342" fill="none" stroke="var(--text)" strokeWidth={1.8} />
                <text x={140} y={22} fontSize="12" fill="var(--muted)">외함</text>
                <text x={231} y={95} fontSize="12" textAnchor="middle">철심</text>
                <text x={196} y={43} fontSize="12" textAnchor="middle" fill="var(--accent)">시험 권선</text>
                <text x={286} y={43} fontSize="12" textAnchor="middle">다른 권선</text>
              </g>
            )}
            {target === 'rotating' && (
              <g>
                <circle cx={226} cy={92} r={60} fill="none" stroke="var(--m-iron)" strokeWidth={14} />
                <circle cx={226} cy={92} r={30} fill="none" stroke="var(--muted)" strokeWidth={2} />
                {Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <circle key={i} cx={226 + 45 * Math.cos(a)} cy={92 + 45 * Math.sin(a)} r={7} fill="var(--accent)" />; })}
                <path d="M74 96 H174" fill="none" stroke="var(--accent)" strokeWidth={2.4} />
                <path d="M293 92 H330 V172" fill="none" stroke="var(--text)" strokeWidth={1.8} />
                <text x={226} y={96} fontSize="12" textAnchor="middle">회전자</text>
                <text x={130} y={88} fontSize="12" textAnchor="middle" fill="var(--accent)">권선</text>
                <text x={290} y={36} fontSize="12">틀(접지)</text>
              </g>
            )}
            {target === 'rectifier' && (
              <g>
                <rect x={150} y={42} width={150} height={104} rx={8} fill="none" stroke="var(--muted)" strokeWidth={3} />
                <path d="M74 96 H196 M232 96 H266" fill="none" stroke="var(--accent)" strokeWidth={2.4} />
                <path d="M196 80 L230 96 L196 112 Z M232 80 V112" fill="none" stroke="var(--accent)" strokeWidth={2.4} />
                <path d="M300 92 H330 V172" fill="none" stroke="var(--text)" strokeWidth={1.8} />
                <text x={225} y={64} fontSize="12" textAnchor="middle" fill="var(--accent)">충전부분</text>
                <text x={300} y={34} fontSize="12" textAnchor="end" fill="var(--muted)">외함</text>
              </g>
            )}

            <rect x={52} y={204} width={220} height={12} rx={3} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            <rect x={52} y={204} width={22 * minutes} height={12} rx={3} fill="var(--accent)" />
            <text x={46} y={214} fontSize="12" textAnchor="end">시간</text>
            <text x={280} y={214} fontSize="12">{`${minutes.toFixed(1)} / 10분`}</text>
          </svg>
          <TimeBar clock={clock} format={(q) => `${(q * 10).toFixed(1)}분`} />
          <Seg label="시험 대상" options={TARGETS} value={target} onChange={setTarget} />
          <p className="fig-note">{note} 점은 절연물로 새는 작은 전류의 길이며, 시간은 1분을 1초로 줄였다.</p>
        </div>
      )}
    </FigFrame>
  );
}
