import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { FIRST, HARD, initial, loopArea, remanence, SOFT, falling, rising, trip, type Iron } from './hyst.math';

type Kind = 'soft' | 'hard' | 'both';
const KINDS = [{ value: 'soft', label: '무른 재료' }, { value: 'hard', label: '단단한 재료' }, { value: 'both', label: '같은 눈금에 겹치기' }] as const;
const BOX = { x0: 20, x1: 340, y0: 22, y1: 222 };
const scaleOf = (Hm: number) => makeScale(BOX, [-Hm, Hm], [-1.8, 1.8]);
/** H 가 음수인 채 내려가는 동안은 반대 방향으로 키우는 것이다 */
const legName = (leg: 'first' | 'fall' | 'rise', H: number) =>
  leg === 'first' ? '처음 자화' : leg === 'rise' ? 'H를 다시 키운다' : H < 0 ? 'H를 반대 방향으로 키운다' : 'H를 줄인다';

function curves(m: Iron, Hm: number) {
  const s = scaleOf(Hm);
  const pts = (f: (H: number) => number, from: number, to: number) => Array.from({ length: 161 }, (_, i) => {
    const H = from + ((to - from) * i) / 160;
    return `${s.x(H).toFixed(1)} ${s.y(f(H)).toFixed(1)}`;
  });
  const up = pts((H) => falling(m, H), m.Hm, -m.Hm);
  const down = pts((H) => rising(m, H), -m.Hm, m.Hm);
  return { s, loop: `M${[...up, ...down].join('L')}Z`, first: `M${pts((H) => initial(m, H), 0, m.Hm).join('L')}` };
}
/** 지금까지 지나온 길 */
function trail(m: Iron, q: number) {
  const s = scaleOf(m.Hm);
  const n = Math.max(1, Math.ceil(q * 300));
  return `M${Array.from({ length: n + 1 }, (_, i) => { const p = trip(m, (q * i) / n); return `${s.x(p.H).toFixed(1)} ${s.y(p.B).toFixed(1)}`; }).join('L')}`;
}
const num = (v: number) => Math.round(v).toLocaleString('ko-KR');
/** 넓이는 유효숫자 세 자리로 */
const area = (m: Iron) => Number(loopArea(m).toPrecision(3)).toLocaleString('ko-KR');

/** 자계를 한 바퀴 돌리면 B 는 다른 길로 돌아오고, 고리의 넓이만큼 에너지가 열이 된다 */
export default function HystLoop() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  useTime(clock);
  const [kind, setKind] = useState<Kind>('soft');
  const m = kind === 'hard' ? HARD : SOFT;
  const c = useMemo(() => curves(m, m.Hm), [m]);
  const both = useMemo(() => ({ soft: curves(SOFT, HARD.Hm), hard: curves(HARD, HARD.Hm) }), []);
  const q = clock.phase;
  const now = trip(m, q);
  const Br = remanence(m);
  const s = c.s;
  return (
    <FigFrame title="히스테리시스 곡선" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="재료" options={KINDS} value={kind} onChange={setKind} />
          <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="자계 H를 한 바퀴 돌릴 때 자속밀도 B가 그리는 고리. 세로축과 만나는 곳이 잔류자기, 가로축과 만나는 곳이 보자력이다">
            <path d={`M${BOX.x0} 122H${BOX.x1}M180 ${BOX.y0}V${BOX.y1}`} stroke="var(--muted)" fill="none" />
            <g fontSize="12" fill="var(--muted)">
              <text x={BOX.x1 + 4} y={126}>H</text>
              <text x={186} y={16}>B [T]</text>
              <text x={BOX.x1} y={236} textAnchor="end">{`가로 끝 ${num(kind === 'soft' ? SOFT.Hm : HARD.Hm)} AT/m`}</text>
            </g>
            {kind === 'both' ? (
              <g>
                <path d={both.hard.loop} fill="var(--ph-a)" fillOpacity={0.16} stroke="var(--ph-a)" strokeWidth={2.4} />
                <path d={both.soft.loop} fill="var(--ph-c)" fillOpacity={0.3} stroke="var(--ph-c)" strokeWidth={2.4} />
                <g fontSize="13">
                  <text x={206} y={204} fill="var(--ph-a)">단단한 재료</text>
                  <text x={98} y={40} textAnchor="end" fill="var(--ph-c)">무른 재료</text>
                </g>
                <path d="M102 38L177 58" stroke="var(--ph-c)" fill="none" />
              </g>
            ) : (
              <g>
                <path d={c.loop} fill="var(--accent)" fillOpacity={0.1} stroke="var(--muted)" strokeDasharray="3 3" />
                <path d={c.first} fill="none" stroke="var(--muted)" strokeDasharray="3 3" />
                <path d={trail(m, q)} fill="none" stroke="var(--ph-b)" strokeWidth={2.8} />
                <circle cx={s.x(now.H)} cy={s.y(now.B)} r={5.5} fill="var(--accent)" />
                <g fill="var(--text)" fontSize="13">
                  <circle cx={180} cy={s.y(Br)} r={3.5} />
                  <circle cx={180} cy={s.y(-Br)} r={3.5} />
                  <circle cx={s.x(-m.Hc)} cy={122} r={3.5} />
                  <circle cx={s.x(m.Hc)} cy={122} r={3.5} />
                  <text x={174} y={s.y(Br) - 8} textAnchor="end">{svgSub('B_r')}</text>
                  <text x={186} y={s.y(-Br) + 18}>{svgSub('−B_r')}</text>
                  <text x={s.x(-m.Hc) - 6} y={116} textAnchor="end">{svgSub('−H_c')}</text>
                  <text x={s.x(m.Hc) + 6} y={138}>{svgSub('H_c')}</text>
                </g>
              </g>
            )}
          </svg>
          {/* 겹쳐 볼 때는 움직일 것이 없어 감추고, 자리는 남긴다 */}
          <div style={kind === 'both' ? { visibility: 'hidden' } : undefined}>
            <TimeBar clock={clock} label="자계의 한 바퀴" format={(p) => (p < FIRST ? '처음' : `${Math.round((100 * (p - FIRST)) / (1 - FIRST))}%`)} />
          </div>
          <p className="fig-note" style={{ minHeight: '3.2em' }}>
            {kind === 'both'
              ? '가로 눈금을 단단한 재료에 맞추면 무른 재료의 고리는 세로선처럼 가늘다. 보자력이 1,000배 다르다.'
              : <>{legName(now.leg, Math.round(now.H))}. H = {minus(num(now.H))} AT/m, B = {minus(now.B.toFixed(2).replace('-0.00', '0.00'))} T</>}
          </p>
          <p className="fig-note">
            {kind === 'both'
              ? `고리의 넓이는 무른 재료 ${area(SOFT)} J/m³, 단단한 재료 ${area(HARD)} J/m³다.`
              : <>B<sub>r</sub> = {Br.toFixed(2)} T, H<sub>c</sub> = {num(m.Hc)} AT/m, 한 바퀴의 넓이 {area(m)} J/m³.</>}
            {' '}보기로 만든 모형 곡선이다. 실제 값은 재료마다 다르다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
