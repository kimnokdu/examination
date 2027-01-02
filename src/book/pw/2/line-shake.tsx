import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { displacement, DROP_AT, PERIOD, type Shake, swing } from './span.math';

const NAMES = ['미풍진동', '갤로핑', '도약'];
const NOTES = [
  '양 끝의 세모가 클램프다. 여러 마디로 나뉘어 잘게 떨면 클램프 곁이 쉼 없이 꺾인다.',
  '붙은 얼음(굵은 띠)이 날개 구실을 한다. 경간 전체가 한 덩어리로 느리고 크게 오르내린다.',
  '얼음이 붙어 처져 있다가 한꺼번에 떨어진다. 정지 위치를 지나 더 솟은 뒤 차츰 잦아든다.',
];
/** 마디의 수와 가장 크게 벗어나는 폭(픽셀) */
const SHAPE = [{ n: 13, big: 9 }, { n: 1, big: 50 }, { n: 1, big: 50 }];

function path(kind: Shake, much: number) {
  const { n, big } = SHAPE[kind];
  return Array.from({ length: 161 }, (_, i) => {
    const u = i / 160;
    const sag = 4 * u * (1 - u);
    const y = 56 + 44 * sag + big * much * (kind === 2 ? sag : displacement(u, n));
    return `${i ? 'L' : 'M'}${(20 + 320 * u).toFixed(1)} ${y.toFixed(1)}`;
  }).join('');
}

/** 잘게 떠는 것, 느리고 크게 흔들리는 것, 한 번 솟았다 잦아드는 것을 움직임으로 가려 본다 */
export default function LineShake() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  useTime(clock);
  const [kind, setKind] = useState<Shake>(0);
  const q = clock.phase;
  const now = path(kind, swing(kind, q));
  const iced = kind === 1 || (kind === 2 && q < DROP_AT);
  return (
    <FigFrame title="전선이 흔들리는 세 가지 모습" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 180" role="img" aria-label={`${NAMES[kind]}에서 전선이 움직이는 모습`} fontSize={13} textAnchor="middle">
            {iced && <path d={now} fill="none" stroke="var(--line)" strokeWidth={11} strokeLinecap="round" />}
            <path d={path(kind, 0)} fill="none" stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="4 4" />
            <path d={now} fill="none" stroke="var(--accent)" strokeWidth={3} />
            {[20, 340].map((x) => <path key={x} d={`M${x - 8} 42L${x + 8} 42L${x} 56Z`} fill="var(--text)" />)}
            <text x={180} y={22} fill="var(--text)">{kind === 2 ? (iced ? '얼음이 붙어 처져 있다' : '얼음이 떨어진 뒤') : NAMES[kind]}</text>
          </svg>
          <TimeBar clock={clock} format={(v) => `${(v * PERIOD).toFixed(1)}초`} />
          <Seg label="현상" options={NAMES.map((label, value) => ({ label, value: value as Shake }))} value={kind} onChange={setKind} />
          <p className="fig-note">{NOTES[kind]} 점선은 정지 위치다. 폭은 키우고 빠르기는 늦추었다.</p>
        </div>
      )}
    </FigFrame>
  );
}
