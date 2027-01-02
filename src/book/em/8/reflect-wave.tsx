import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { envelope, MEDIA, shares, wall, waves, type Medium, type Which } from './wall.math';

const [LEFT, RIGHT] = [-1.5, 1];
const TOP = 2.1;
const S = makeScale({ x0: 8, x1: 352, y0: 34, y1: 184 }, [LEFT, RIGHT], [-TOP, TOP]);
const EDGE = S.x(0);

function Picture({ clock, medium, which }: { clock: Clock; medium: Medium; which: Which }) {
  useTime(clock);
  const q = clock.phase;
  const w = wall(medium);
  const color = which === 'E' ? 'var(--ph-a)' : 'var(--ph-b)';
  const { back, through } = shares(w);
  const pct = Math.round(100 * back);
  const at = (x: number) => waves(w, which, x, q);
  const edge = at(0);
  const bar = { x: 8, w: 344, y: 222 };
  return (
    <svg className="viz-svg" viewBox="0 0 360 252" role="img" aria-label="경계에 들어온 파가 일부는 되돌아가고 일부는 넘어가는 그림">
      <rect x={EDGE} y={24} width={S.box.x1 - EDGE} height={166} fill="var(--muted)" opacity={medium === 'pec' ? 0.35 : 0.14} />
      <path d={`M${S.box.x0} ${S.y(0)}H${S.box.x1}`} fill="none" stroke="var(--line)" strokeWidth={1} />
      <path d={`M${EDGE} 24V190`} fill="none" stroke="var(--text)" strokeWidth={1.6} />
      <path d={S.path((x) => envelope(w, which, x), LEFT, 0, 150)} fill="none" stroke="var(--muted)" strokeWidth={1} />
      <path d={S.path((x) => -envelope(w, which, x), LEFT, 0, 150)} fill="none" stroke="var(--muted)" strokeWidth={1} />
      <path d={S.path((x) => at(x).i, LEFT, 0, 150)} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="7 3" />
      <path d={S.path((x) => at(x).r, LEFT, 0, 150)} fill="none" stroke="var(--text)" strokeWidth={1.6} strokeDasharray="1.5 3" />
      <path d={S.path((x) => at(x).left, LEFT, 0, 200)} fill="none" stroke={color} strokeWidth={2.6} />
      <path d={S.path((x) => at(x).t, 0, RIGHT, 300)} fill="none" stroke={color} strokeWidth={2.6} />
      <circle cx={EDGE} cy={S.y(edge.left)} r={4} fill={color} />
      <circle cx={EDGE} cy={S.y(edge.t)} r={4} fill="var(--bg)" stroke={color} strokeWidth={2} />
      <text x={10} y={16} fontSize="12" fontWeight={700} fill="var(--text)">진공</text>
      <text x={EDGE + 8} y={16} fontSize="12" fontWeight={700} fill="var(--text)">{MEDIA[medium].name}</text>
      <text x={10} y={206} fontSize="12" fill="var(--text)">{`에너지: 반사 ${pct}%`}</text>
      <text x={352} y={206} fontSize="12" textAnchor="end" fill="var(--text)">{`경계를 넘음 ${100 - pct}%`}</text>
      <rect x={bar.x} y={bar.y} width={bar.w * back} height={14} fill="var(--flow)" opacity={0.4} />
      <rect x={bar.x + bar.w * back} y={bar.y} width={bar.w * through} height={14} fill="var(--flow)" />
      <rect x={bar.x} y={bar.y} width={bar.w} height={14} fill="none" stroke="var(--muted)" strokeWidth={1} />
    </svg>
  );
}

/** 경계에서는 합친 파와 넘어간 파가 이어진다. 둘째 매질의 도전율이 클수록 더 많이 되돌아가고, 완전 도체 앞에는 정재파가 선다 */
export default function ReflectWaveFigure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(5, host);
  const [medium, setMedium] = useState<Medium>('glass');
  const [which, setWhich] = useState<Which>('E');
  return (
    <FigFrame title="경계에 부딪친 평면파" host={host}>
      {() => (
        <div className="fig-body">
          <Picture clock={clock} medium={medium} which={which} />
          <p className="legend-row"><span>┅ 긴 점선: 입사파</span> <span>··· 점선: 반사파</span> <span style={{ color: which === 'E' ? 'var(--ph-a)' : 'var(--ph-b)' }}>■ 굵은 선: 실제의 {which === 'E' ? '전계 E' : '자계 H'}</span></p>
          <TimeBar clock={clock} format={(v) => `${Math.round(v * 360)}°`} label="위상" />
          <Seg label="오른쪽 매질" options={(Object.keys(MEDIA) as Medium[]).map((m) => ({ value: m, label: MEDIA[m].name }))} value={medium} onChange={setMedium} />
          <Seg label="보는 것" options={[{ value: 'E', label: '전계 E' }, { value: 'H', label: '자계 H' }] as const} value={which} onChange={setWhich} />
          <p className="fig-note">왼쪽의 가는 곡선은 굵은 선이 닿는 가장 큰 값이다. 비유전율은 유전체부터 도체까지 4이고, 손실 매질은 σ/ωε가 1, 도체는 20이다. 실제 금속은 이 값이 훨씬 커서 거의 완전 도체처럼 되돌린다.</p>
        </div>
      )}
    </FigFrame>
  );
}
