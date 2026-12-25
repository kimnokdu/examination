import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { fill, type Fill } from './fill.math';

const KINDS = [{ value: 'series', label: '판과 나란히 겹침(직렬)' }, { value: 'parallel', label: '옆으로 나눔(병렬)' }] as const;
/** 단면의 왼쪽, 너비, 위, 높이 */
const [X, W, Y, H] = [40, 240, 14, 84];
/** 빈 콘덴서의 전계를 나타내는 선의 수 */
const LINES = 8;
const num = (v: number) => v.toFixed(2);

/** n 개의 전기력선(아래로)을 x0~x1 에 고르게 */
function Lines({ n, x0, x1, y0, y1 }: { n: number; x0: number; x1: number; y0: number; y1: number }) {
  const head = Math.min(6, (y1 - y0) * 0.5);
  if (y1 - y0 < 3 || x1 - x0 < 1) return null;
  return (
    <g stroke="var(--text)" fill="var(--text)">
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
        const mid = (y0 + y1) / 2 + head / 2;
        return (
          <g key={i}>
            <path d={`M${x} ${y0}V${y1}`} strokeWidth={1} fill="none" />
            <path d={`M${x} ${mid}L${x - 2} ${mid - head}L${x + 2} ${mid - head}Z`} stroke="none" />
          </g>
        );
      })}
    </g>
  );
}

/** 같은 양의 유전체라도 겹쳐 넣으면 빈틈의 전계가 세지고 C 는 조금만 늘며, 나누어 넣으면 C 가 넣은 만큼 곧게 는다 */
export default function FillTwo() {
  const [kind, setKind] = useState<Fill>('series');
  const [f, setF] = useState(0.5);
  const [er, setEr] = useState(4);
  const v = fill(kind, f, er);
  const series = kind === 'series';
  // 겹침: 위가 공기, 아래가 유전체. 나눔: 왼쪽이 공기, 오른쪽이 유전체
  const cutY = Y + H * (1 - f);
  const cutX = X + W * (1 - f);
  const count = (e: number) => Math.max(1, Math.round(LINES * e));
  const s = makeScale({ x0: 44, x1: 340, y0: 22, y1: 112 }, [0, 1], [1, 6]);
  const bars = [['공기', v.eAir, f < 1], ['유전체', v.eIn, f > 0]] as const;
  return (
    <FigFrame title="유전체를 채우는 두 가지 방법">
      {() => (
        <div className="fig-body">
          <Seg label="채우는 방법" options={KINDS} value={kind} onChange={setKind} />
          <svg className="viz-svg" viewBox="0 0 360 172" role="img" aria-label="평행판의 단면과 전기력선, 두 곳의 전계 크기 막대">
            {f > 0 && <rect x={series ? X : cutX} y={series ? cutY : Y} width={series ? W : W * f} height={series ? H * f : H} fill="var(--accent)" fillOpacity={0.2} stroke="none" />}
            {series ? (
              <>
                {f < 1 && <Lines n={count(v.eAir)} x0={X} x1={X + W} y0={Y} y1={cutY} />}
                {f > 0 && <Lines n={count(v.eIn)} x0={X} x1={X + W} y0={cutY} y1={Y + H} />}
              </>
            ) : (
              // 전계가 어디나 같으므로 선의 간격이 고르다
              Array.from({ length: LINES }, (_, i) => <Lines key={i} n={1} x0={X + (i * W) / LINES} x1={X + ((i + 1) * W) / LINES} y0={Y} y1={Y + H} />)
            )}
            <path d={`M${X} ${Y - 3}H${X + W}`} stroke="var(--pole-n)" strokeWidth={6} fill="none" />
            <path d={`M${X} ${Y + H + 3}H${X + W}`} stroke="var(--pole-s)" strokeWidth={6} fill="none" />
            <g fontSize="12" fill="var(--text)">
              <text x={X - 10} y={Y + 2} textAnchor="end" fill="var(--pole-n)">+판</text>
              <text x={X - 10} y={Y + H + 7} textAnchor="end" fill="var(--pole-s)">−판</text>
              {f < 1 && <text x={X + W + 10} y={Y + 24} fill="var(--muted)">{series ? '위: 공기' : '왼쪽: 공기'}</text>}
              {f > 0 && <text x={X + W + 10} y={Y + 64} fill="var(--accent)">{series ? '아래: 유전체' : '오른쪽:'}</text>}
              {f > 0 && !series && <text x={X + W + 10} y={Y + 80} fill="var(--accent)">유전체</text>}
              <text x={4} y={122} fill="var(--muted)">전계의 세기(빈 콘덴서가 1배)</text>
              {bars.map(([name, e, there], i) => (
                <g key={name}>
                  <text x={4} y={142 + i * 22}>{name}</text>
                  {there ? (
                    <>
                      <rect x={52} y={132 + i * 22} width={e * 40} height={12} fill="var(--accent)" />
                      <text x={58 + e * 40} y={142 + i * 22}>{`${num(e)}배`}</text>
                    </>
                  ) : <text x={52} y={142 + i * 22} fill="var(--muted)">없다</text>}
                </g>
              ))}
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 146" role="img" aria-label="채운 비율에 따른 정전용량. 옆으로 나눈 것은 곧은 선, 겹친 것은 아래로 처진 곡선">
            <Axes s={s} xTicks={[0, 0.5, 1]} yTicks={[1, 2, 4, 6]} yLabel="정전용량(빈 콘덴서가 1배)" xLabel="유전체가 차지하는 비율" fmtX={(x) => `${x * 100}%`} />
            <path d={s.path((x) => fill('parallel', x, er).C)} fill="none" stroke={series ? 'var(--muted)' : 'var(--accent)'} strokeWidth={series ? 1.6 : 2.6} strokeDasharray={series ? '5 4' : undefined} />
            <path d={s.path((x) => fill('series', x, er).C)} fill="none" stroke={series ? 'var(--accent)' : 'var(--muted)'} strokeWidth={series ? 2.6 : 1.6} strokeDasharray={series ? undefined : '5 4'} />
            <circle cx={s.x(f)} cy={s.y(v.C)} r={5} fill="var(--accent)" />
            <text x={340} y={15} fontSize="13" fontWeight={700} textAnchor="end" fill="var(--accent)">{svgSub(`C = ${num(v.C)}배`)}</text>
          </svg>
          <Slider label="유전체의 비율" min={0} max={1} step={0.05} value={f} onChange={setF} format={(x) => `${Math.round(x * 100)}%`} />
          <Slider label="비유전율" min={2} max={6} step={1} value={er} onChange={setEr} />
          <p className="fig-note">전압은 같게 두었다. 점선은 고르지 않은 방법이다. 선의 수는 전계를 어림해 나타내고, 정확한 값은 막대가 보인다.</p>
        </div>
      )}
    </FigFrame>
  );
}
