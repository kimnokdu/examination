import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { minus } from '../../../visuals/common/geom';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { join } from './join.math';

const SECOND = [{ value: 0, label: '빈 것' }, { value: 100, label: '100 V, 같은 극끼리' }, { value: -100, label: '100 V, 반대 극끼리' }] as const;
const [C1, V1] = [3, 200];
/** 0 V 의 높이, 1 V 의 픽셀, 1 μF 의 너비 */
const [ZERO, PX, W] = [146, 0.55, 14];
const num = (v: number) => minus(Math.round(v));
const moved = (phase: number) => (phase < 0.2 ? 0 : phase < 0.75 ? (1 - Math.exp((-5 * (phase - 0.2)) / 0.55)) / (1 - Math.exp(-5)) : 1);

/** 이어 놓으면 전하의 합은 그대로인 채 두 전압이 같아지고, 에너지는 줄어든다 */
export default function Rejoin() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(7, host);
  useTime(clock);
  const [v2, setV2] = useState(0);
  const [c2, setC2] = useState(1);
  const g = moved(clock.phase);
  const r = join(C1, V1, c2, v2, g);
  const tanks = [[36, C1, r.a, 1], [190, c2, r.b, 2]] as const;
  const mJ = (u: number) => u / 1000;
  // 막대 셈: 표시하는 두 값의 합이 처음 값과 맞도록 남은 쪽을 차로 적는다
  const all = Number(mJ(r.before).toFixed(1));
  const stored = Number(mJ(r.stored).toFixed(1));
  const lost = Number((all - stored).toFixed(1));
  const bar = 230 / mJ(r.before);
  return (
    <FigFrame title="충전한 콘덴서끼리 잇기" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 282" role="img" aria-label="두 콘덴서의 전압을 높이로, 용량을 너비로 그린 네모. 넓이가 전하다">
            {tanks.map(([x, c, v, i]) => (
              <g key={i}>
                <rect x={x} y={v >= 0 ? ZERO - v * PX : ZERO} width={c * W} height={Math.abs(v) * PX} fill={v >= 0 ? 'var(--accent)' : 'var(--pole-s)'} fillOpacity={0.45} stroke={v >= 0 ? 'var(--accent)' : 'var(--pole-s)'} />
                <g fontSize="13" fill="var(--text)">
                  <text x={x} y={226}>{svgSub(`C_${i} = ${c} μF`)}</text>
                  <text x={x} y={16}>{svgSub(`V_${i} = ${num(v)} V`)}</text>
                </g>
              </g>
            ))}
            <path d={`M20 ${ZERO}H340`} stroke="var(--muted)" strokeWidth={1.2} fill="none" />
            <text x={356} y={ZERO + 4} fontSize="12" textAnchor="end" fill="var(--muted)">0</text>
            {g === 1 && <path d={`M20 ${ZERO - r.end * PX}H340`} stroke="var(--text)" strokeWidth={1} strokeDasharray="5 4" fill="none" />}
            <g fontSize="12" fill="var(--text)">
              <text x={4} y={251}>남음</text>
              <rect x={40} y={241} width={mJ(r.stored) * bar} height={12} fill="var(--accent)" />
              <text x={356} y={251} textAnchor="end">{`${stored.toFixed(1)} mJ`}</text>
              <text x={4} y={272}>열로</text>
              <rect x={40} y={262} width={mJ(r.lost) * bar} height={12} fill="var(--force)" />
              <text x={356} y={272} textAnchor="end">{`${lost.toFixed(1)} mJ`}</text>
            </g>
          </svg>
          <Seg label="둘째 콘덴서" options={SECOND} value={v2} onChange={setV2} />
          <Slider label="C_2" min={1} max={9} step={1} value={c2} onChange={setC2} format={(v) => `${v} μF`} />
          <TimeBar clock={clock} format={(q) => (moved(q) === 0 ? '잇기 전' : moved(q) === 1 ? '이은 뒤' : '옮는 중')} />
          <p className="fig-note">네모의 높이가 전압, 너비가 용량이라 넓이가 전하다. 0 아래의 네모는 극이 거꾸로라는 뜻이고, 그 전하는 뺀다. 전하의 합은 내내 {num(C1 * V1 + c2 * v2)} μC다. 위에 적은 V<sub>1</sub>, V<sub>2</sub>는 지금의 전압이고, 본문 식의 V<sub>1</sub>, V<sub>2</sub>는 잇기 전의 전압이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
