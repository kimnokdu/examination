import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { INSTANT, INSTANT_TIME, LIMIT, thermalTime, tripTime } from './protect.math';

const lg = Math.log10;
const S = makeScale({ x0: 48, x1: 344, y0: 26, y1: 226 }, [0, lg(20)], [-2, 4]);
const X = [1, 2, 3, 5, 10, 20];
const Y = [-2, -1, 0, 1, 2, 3, 4];
const NAME = ['0.01', '0.1', '1', '10', '100', '1000', '10000'];
const say = (t: number) => (t >= 100 ? `${Math.round(t / 60)}분` : t >= 10 ? `${Math.round(t)}초` : t >= 1 ? `${t.toFixed(1)}초` : `${t.toFixed(2)}초`);

/** 전류가 커질수록 빨리 끊고, 정한 배수를 넘으면 시간을 기다리지 않는다. 뜨거울 때는 더 빨리 끊는다 */
export default function TripCurve() {
  const [i, setI] = useState(2);
  const [hot, setHot] = useState(false);
  const before = hot ? 1 : 0;
  const t = tripTime(i, before);
  const curve = (b: number) => S.path((v) => lg(thermalTime(10 ** v, b)), lg(LIMIT) + 1e-4, lg(INSTANT), 300);
  const kind = t === Infinity ? 'none' : i >= INSTANT ? 'now' : 'heat';
  return (
    <FigFrame title="전류와 동작시간">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 260" role="img" aria-label="가로축은 전류의 배수, 세로축은 동작시간인 로그 그래프">
            <Axes s={S} xTicks={X.map(lg)} yTicks={Y} fmtX={(v) => String(Math.round(10 ** v))} fmtY={(v) => NAME[v + 2]} xLabel="전류(정격의 배수)" yLabel="동작시간(초)" />
            <path d={curve(hot ? 0 : 1)} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="4 3" />
            <path d={curve(before)} fill="none" stroke="var(--ph-a)" strokeWidth={2.8} />
            <path d={`M${S.x(1)} ${S.y(lg(thermalTime(INSTANT, before)))}L${S.x(1)} ${S.y(lg(INSTANT_TIME))}L${S.x(lg(20))} ${S.y(lg(INSTANT_TIME))}`} fill="none" stroke="var(--accent)" strokeWidth={2.8} />
            <line x1={S.x(lg(i))} x2={S.x(lg(i))} y1={26} y2={226} stroke="var(--text)" strokeWidth={1.2} strokeDasharray="2 3" />
            {kind !== 'none' && <circle cx={S.x(lg(i))} cy={S.y(lg(t))} r={6} fill="var(--text)" />}
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--ph-a)' }} />바이메탈</span>
            <span><i style={{ background: 'var(--accent)' }} />전자석</span>
            <span><i style={{ background: 'var(--muted)' }} />{hot ? '식어 있을 때(파선)' : '뜨거울 때(파선)'}</span>
          </p>
          <Slider label="전류" min={1} max={20} step={0.1} value={i} onChange={setI} format={(v) => `${v.toFixed(1)}배`} />
          <Seg label="그 전의 상태" options={[{ value: false, label: '식어 있다가' }, { value: true, label: '정격으로 돌다가' }]} value={hot} onChange={setHot} />
          <p className="fig-note" aria-live="polite" style={{ minHeight: '3.2em' }}>
            {kind === 'none' ? '오래 흘러도 바이메탈이 걸쇠까지 휘지 못한다. 동작하지 않는다.'
              : kind === 'now' ? `전자석이 바로 연다. 약 ${INSTANT_TIME}초다. 그 전의 상태와 관계없다.`
                : `바이메탈이 휘어 약 ${say(t)} 뒤에 연다.`}
          </p>
          <p className="fig-note">한 가지 보기의 값이다. 열 시정수 150초, 동작 한계 1.15배, 순시 10배로 두었다. 실제 값은 제품의 곡선을 본다.</p>
        </div>
      )}
    </FigFrame>
  );
}
