import { useId, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { minus } from '../../../visuals/common/geom';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { margins, marginNotes, one, openLoop, sideOf } from './nyquist.math';
import { pathOf, plane, PlaneAxes } from './parts/splane';

const P = plane({ x0: 6, x1: 354, y0: 6, y1: 246 }, [-2.1, 1.5], [-1.12, 1.12]);
/** ω = 0.1 에서 100 까지. 흐린 전체 곡선에 쓴다 */
const W = Array.from({ length: 500 }, (_, i) => 10 ** (-1 + (3 * i) / 499));
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** 이득여유는 음의 실수축을 지나는 점까지의 거리에서, 위상여유는 단위원과 만나는 점의 각에서 잰다는 것을 알게 된다 */
export default function MarginMeasure() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  useTime(clock);
  const [K, setK] = useState(2);
  const id = useId().replace(/:/g, '');
  const m = margins(K);
  const u = clock.phase;
  // 0~0.4 곡선을 따라가기, 0.4~0.65 이득여유, 0.65~0.9 위상여유
  const [walk, gm, pm] = [clamp(u / 0.4), clamp((u - 0.4) / 0.2), clamp((u - 0.65) / 0.2)];
  // 곡선이 상자에 들어오는 ω 부터 10 까지를 고르게 훑고, 끝에서 나머지를 마저 긋는다
  const from = W.find((w) => { const z = openLoop(K, w); return z.im > -1.12 && z.re > -2.1; }) ?? W[0];
  const head = from * (10 / from) ** walk;
  const shown = walk < 1 ? [...W.filter((w) => w < head), head] : W;
  const last = openLoop(K, shown[shown.length - 1]);
  const cross = openLoop(K, m.wpc);
  const unit = openLoop(K, m.wgc);
  const angle = -Math.PI + (m.pm * Math.PI) / 180 * pm;
  const arc = Array.from({ length: 30 }, (_, i) => { const a = -Math.PI + ((angle + Math.PI) * i) / 29; return { re: 0.45 * Math.cos(a), im: 0.45 * Math.sin(a) }; });
  const side = sideOf(m.gm - 1);
  const state = side === 0 ? '임계안정' : side > 0 ? '안정' : '불안정';
  const notes = marginNotes(m.a, m.pm);
  const note = u < 0.4 ? '① ω를 키우며 곡선을 따라간다. 진행 방향의 왼쪽에 −1이 있으면 안정하다.'
    : u < 0.65 ? notes.gain : notes.phase;
  return (
    <FigFrame title="나이퀴스트선도에서 여유 재기" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label={`K/[s(1+s)(1+0.25s)] 의 나이퀴스트선도. 이득여유 ${one(m.gmDb)} dB, 위상여유 ${one(m.pm)}도`}>
            <clipPath id={id}><rect x={P.x0} y={P.y0} width={P.x1 - P.x0} height={P.y1 - P.y0} /></clipPath>
            <PlaneAxes p={P} />
            <circle cx={P.x(0)} cy={P.y(0)} r={P.x(1) - P.x(0)} fill="none" stroke="var(--muted)" strokeDasharray="4 4" />
            <g clipPath={`url(#${id})`}>
              <path d={pathOf(P, W.map((w) => openLoop(K, w)))} fill="none" stroke="var(--muted)" strokeWidth={1} />
              <path d={pathOf(P, shown.map((w) => openLoop(K, w)))} fill="none" stroke="var(--ph-a)" strokeWidth={2.6} />
              {walk < 1 && <circle cx={P.x(last.re)} cy={P.y(last.im)} r={5} fill="var(--ph-a)" />}
            </g>
            {gm > 0 && (
              <g>
                <line x1={P.x(0)} y1={P.y(0)} x2={P.x(cross.re * gm)} y2={P.y(0)} stroke="var(--ph-b)" strokeWidth={5} />
                <circle cx={P.x(cross.re)} cy={P.y(0)} r={4} fill="var(--ph-b)" />
              </g>
            )}
            {pm > 0 && (
              <g>
                <line x1={P.x(0)} y1={P.y(0)} x2={P.x(unit.re)} y2={P.y(unit.im)} stroke="var(--ph-c)" strokeWidth={2.4} />
                <path d={pathOf(P, arc)} fill="none" stroke="var(--ph-c)" strokeWidth={2.4} />
                <circle cx={P.x(unit.re)} cy={P.y(unit.im)} r={4.5} fill="var(--ph-c)" />
              </g>
            )}
            <circle cx={P.x(-1)} cy={P.y(0)} r={4} fill="var(--bad)" />
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--ph-b)' }} />a<output>{gm > 0 ? m.a.toFixed(2) : '…'}</output></span>
            <span>GM<output>{gm > 0 ? `${minus(one(m.gmDb))} dB` : '…'}</output></span>
            <span><i style={{ background: 'var(--ph-c)' }} />PM<output>{pm > 0 ? `${minus(one(m.pm))}°` : '…'}</output></span>
          </p>
          <p className="fig-note" aria-live="off">{`${note}`}</p>
          <TimeBar clock={clock} format={(q) => (q < 0.4 ? '곡선' : q < 0.65 ? '이득여유' : '위상여유')} label="재는 차례" />
          <Slider label="이득 K" min={1} max={8} step={0.5} value={K} onChange={setK} format={(v) => `${v}${v === 5 ? ' 경계' : ''}`} />
          <p className="fig-note">{`GH = K/[s(1+s)(1+0.25s)], K = ${K}: ${state}. 점선은 반지름 1인 원이고, 그 원이 실수축의 왼쪽과 만나는 점이 −1이다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}
