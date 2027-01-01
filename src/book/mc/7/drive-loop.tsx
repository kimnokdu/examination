import { useMemo, useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { LOAD_AT, loop, sample, settled, SPAN, type Loop } from './setting.math';

const S = makeScale({ x0: 44, x1: 344, y0: 24, y1: 136 }, [0, SPAN], [65, 105]);
const pct = (v: number) => `${(v * 100).toFixed(1)} %`;
const WHY: Record<Loop, string> = {
  open: '속도를 재지 않으므로 조작부의 출력이 그대로다. 부하만큼 속도가 떨어진 채 남는다.',
  p: '차이가 있어야 출력이 커진다. 그래서 작은 차이가 끝까지 남는다.',
  pi: '차이를 시간으로 쌓아 출력에 더한다. 차이가 0이 될 때까지 출력이 커진다.',
};

function Drawing({ clock, kind, load }: { clock: Clock; kind: Loop; load: number }) {
  useTime(clock);
  const run = useMemo(() => loop(kind, load), [kind, load]);
  const q = clock.phase;
  const t = q * SPAN;
  const [w, u] = [sample(run.w, q), sample(run.u, q)];
  const closed = kind !== 'open';
  const box = (x: number, width: number, name: string, value: string) => (
    <g>
      <rect x={x} y={30} width={width} height={42} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
      <text x={x + width / 2} y={48} fontSize="12" textAnchor="middle" fill="var(--text)">{name}</text>
      <text x={x + width / 2} y={65} fontSize="12" textAnchor="middle" fill="var(--flow)">{value}</text>
    </g>
  );
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 126" role="img" aria-label="목표, 조절부, 조작부, 전동기, 검출부를 이은 블록선도">
        {box(4, 62, '목표', '100 %')}
        {box(92, 74, '조절부', closed ? `차 ${pct(1 - w).replace('-', '−')}` : '명령 그대로')}
        {box(192, 66, '인버터', pct(u))}
        {box(284, 72, '전동기', pct(w))}
        {[[66, 92], [166, 192], [258, 284]].map(([a, b]) => <Arrow key={a} x1={a} y1={51} x2={b} y2={51} color="var(--text)" width={1.8} />)}
        {t >= LOAD_AT && load > 0 && <Arrow x1={320} y1={6} x2={320} y2={29} color="var(--force)" width={2.6} />}
        {t >= LOAD_AT && load > 0 && <text x={308} y={18} fontSize="12" textAnchor="end" fill="var(--force)">부하</text>}
        {closed && <path d="M320 72L320 106L268 106M182 106L129 106L129 82" fill="none" stroke="var(--text)" strokeWidth={1.8} />}
        {closed && <polygon points="129,73 124,83 134,83" fill="var(--text)" />}
        {closed && <rect x={182} y={92} width={86} height={28} rx={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />}
        <text x={225} y={110} fontSize="12" textAnchor="middle" fill={closed ? 'var(--text)' : 'var(--muted)'}>{closed ? '속도 검출' : '속도를 재지 않는다'}</text>
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 170" role="img" aria-label="가로축은 시간, 세로축은 속도인 그래프">
        <Axes s={S} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[70, 80, 90, 100]} xLabel="시간(초)" yLabel="속도(정격의 %)" />
        <line x1={S.x(0)} x2={S.x(SPAN)} y1={S.y(100)} y2={S.y(100)} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
        <path d={S.path((x) => 100 * sample(run.w, x / SPAN), 0, SPAN, 300)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
        <circle cx={S.x(t)} cy={S.y(100 * w)} r={5.5} fill="var(--accent)" />
      </svg>
    </>
  );
}

/** 속도를 재어 되먹이면 부하가 걸려도 속도가 거의 그대로이고, 적분을 더하면 차이가 사라진다 */
export default function DriveLoop() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(SPAN, host);
  const [kind, setKind] = useState<Loop>('open');
  const [load, setLoad] = useState(1);
  return (
    <FigFrame title="부하가 걸려도 속도를 지키기" host={host}>
      {() => (
        <div className="fig-body">
          <Drawing clock={clock} kind={kind} load={load} />
          <TimeBar clock={clock} format={(q) => `${(q * SPAN).toFixed(1)}초`} />
          <Seg label="제어 방법" options={[{ value: 'open', label: '재지 않음' }, { value: 'p', label: '비례' }, { value: 'pi', label: '비례 + 적분' }]} value={kind} onChange={setKind} />
          <Slider label="부하" min={0} max={1.5} step={0.1} value={load} onChange={setLoad} format={(v) => `${Math.round(v * 100)}%`} />
          <p className="fig-note" aria-live="polite" style={{ minHeight: '4.8em' }}>{load === 0 ? '부하를 걸지 않아 속도가 그대로다.' : `${WHY[kind]} 마지막 속도는 ${pct(settled(kind, load))}다.`}</p>
          <p className="fig-note">2초에 부하를 건다. 조절부의 비례 이득은 4다.</p>
        </div>
      )}
    </FigFrame>
  );
}
