import { Txt } from '../../../visuals/common/symbols';
import { htmlSub } from '../../../visuals/common/sub';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { overshoot, peakTime, percent, second, times } from './response.math';

type Mark = 'delay' | 'rise' | 'peak' | 'settle2' | 'settle5' | 'ratio';
const STEPS = [
  { title: '지연시간', text: '응답이 끝값의 50 %에 처음 닿는 때까지다. 반응이 나타나기까지 얼마나 걸리는가를 본다.', p: { mark: 'delay' as Mark, zeta: 0.3 } },
  { title: '상승시간', text: '10 %에서 90 %까지 올라가는 데 걸린 시간이다. 얼마나 가파르게 오르는가를 본다.', p: { mark: 'rise' as Mark, zeta: 0.3 } },
  { title: '첨두시간과 오버슈트', text: '첫 꼭대기의 시각이 첨두시간, 그때 끝값을 넘은 양이 최대 오버슈트다.', p: { mark: 'peak' as Mark, zeta: 0.3 } },
  { title: '정정시간 ±2 %', text: '끝값의 ±2 % 띠 안에 들어가 **다시는 나오지 않는** 때다. 처음 지나가는 때가 아니다.', p: { mark: 'settle2' as Mark, zeta: 0.3 } },
  { title: '정정시간 ±5 %', text: '띠를 ±5 %로 넓히면 같은 곡선이라도 정정시간이 짧아진다. 그래서 어느 띠인지 꼭 밝힌다.', p: { mark: 'settle5' as Mark, zeta: 0.3 } },
  { title: '꼭대기끼리의 비', text: '둘째 오버슈트를 첫째(최대) 오버슈트로 나눈 값이다. **작을수록 흔들림이 빨리 사라진다.** 사이의 골은 세지 않는다.', p: { mark: 'ratio' as Mark, zeta: 0.3 } },
];
/** 고유각주파수는 2 rad/s 로 고정한다 */
const WN = 2;
const END = 8;

/** 지연·상승·첨두·정정시간과 오버슈트가 같은 응답 곡선의 어느 점에서 읽히는지 알게 된다 */
export default function Metrics() {
  const { p, change, guide } = useGuided(STEPS);
  const { mark, zeta } = p;
  const s = makeScale({ x0: 34, x1: 344, y0: 20, y1: 184 }, [0, END], [0, 1.8]);
  const c = (t: number) => second(zeta, WN * t);
  const band = mark === 'settle5' ? 0.05 : 0.02;
  const t = times(zeta, WN, band);
  const tp = peakTime(zeta, WN);
  const mp = overshoot(zeta);
  const settling = mark === 'settle2' || mark === 'settle5';
  const drop = (x: number, level: number, key: string) => (
    <g key={key}>
      <path d={`M34 ${s.y(level)}H${s.x(x)}V184`} fill="none" stroke="var(--muted)" strokeDasharray="3 3" />
      <circle cx={s.x(x)} cy={s.y(level)} r={4.5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
    </g>
  );
  const up = (x: number, level: number, name: string) => (
    <g>
      <line x1={s.x(x)} y1={s.y(level)} x2={s.x(x)} y2={s.y(1)} stroke="var(--accent)" strokeWidth={3} />
      <Txt x={s.x(x)} y={s.y(level) - 12} color="var(--accent)">{name}</Txt>
    </g>
  );
  const say = mark === 'delay' ? `t_d = ${t.delay.toFixed(2)} s`
    : mark === 'rise' ? `t_r = ${t.r90.toFixed(2)} − ${t.r10.toFixed(2)} = ${(Number(t.r90.toFixed(2)) - Number(t.r10.toFixed(2))).toFixed(2)} s`
      : mark === 'peak' ? (tp === null ? '꼭대기가 없어 첨두시간을 정하지 않는다. 오버슈트는 0이다.' : `t_p = ${tp.toFixed(2)} s,  M_p = ${percent(mp)} %`)
        : settling ? `±${band * 100} %: t_s = ${t.settle.toFixed(2)} s`
          : tp === null ? '꼭대기가 없어 비를 정하지 않는다.' : `M_p = ${mp.toFixed(3)}, 둘째 ${(mp ** 3).toFixed(3)}, 비 ${(mp * mp).toFixed(3)}${3 * tp > END ? ' (둘째는 그림 밖)' : ''}`;
  return (
    <FigFrame title="과도응답의 지표를 곡선에서 읽기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 216" role="img" aria-label={`감쇠비 ${zeta}인 계단 응답에서 ${guide.steps[guide.at].title}`}>
            <Axes s={s} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 0.5, 1, 1.5]} yLabel="c(t)" xLabel="t (s)" />
            {settling && <rect x={34} y={s.y(1 + band)} width={310} height={s.y(1 - band) - s.y(1 + band)} fill="var(--ph-b)" opacity={0.35} />}
            <line x1={34} y1={s.y(1)} x2={344} y2={s.y(1)} stroke="var(--text)" strokeWidth={1.4} strokeDasharray="6 4" />
            <path d={s.path(c, 0, END, 400)} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
            {mark === 'delay' && drop(t.delay, 0.5, 'd')}
            {mark === 'rise' && [drop(t.r10, 0.1, 'a'), drop(t.r90, 0.9, 'b'), <line key="span" x1={s.x(t.r10)} y1={178} x2={s.x(t.r90)} y2={178} stroke="var(--accent)" strokeWidth={5} />]}
            {mark === 'peak' && tp !== null && [drop(tp, 1 + mp, 'p'), <g key="m">{up(tp, 1 + mp, 'M_p')}</g>]}
            {settling && drop(t.settle, c(t.settle), 's')}
            {mark === 'ratio' && tp !== null && <g>{up(tp, 1 + mp, '첫째')}{3 * tp <= END && up(3 * tp, 1 + mp ** 3, '둘째')}</g>}
          </svg>
          <p className="fig-note" style={{ textAlign: 'center', minHeight: '1.6em' }} aria-live="polite">{htmlSub(say)}</p>
          <Guide {...guide} />
          <details className="fig-more">
            <summary>감쇠비를 바꿔 보기</summary>
            <Slider label="감쇠비 ζ" min={0.3} max={1.2} step={0.05} value={zeta} onChange={(v) => change({ zeta: Number(v.toFixed(2)) })} />
            <p className="fig-note">고유각주파수는 2 rad/s로 두었다.</p>
          </details>
        </div>
      )}
    </FigFrame>
  );
}
