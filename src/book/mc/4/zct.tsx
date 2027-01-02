import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { Round, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { add, lineCurrents, size, type C, type Zero } from './instrument.math';

const STATES = [{ value: 'balanced', label: '평형 부하' }, { value: 'uneven', label: '불평형 부하' }, { value: 'ground', label: 'a상 지락' }] as const;
const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];
const AT: C[] = [[96, 66], [75, 98], [117, 98]];
const NOTE: Record<Zero, string> = {
  balanced: '세 전류를 이어 그리면 제자리로 돌아온다. 철심에는 자속이 생기지 않고 계전기는 가만히 있다.',
  uneven: '세 전류의 크기가 저마다 달라도, 나간 전류는 모두 다른 선으로 돌아온다. 합은 여전히 0이다.',
  ground: 'a상 전류의 일부가 땅으로 새어 돌아오지 않는다. 그 몫만큼 삼각형이 닫히지 않고, 그 몫이 철심에 자속을 만든다.',
};

function Section({ clock, state }: { clock: Clock; state: Zero }) {
  useTime(clock);
  const wt = clock.phase * 2 * Math.PI;
  /** 벡터의 순시값(가로 성분이 아니라 사인: 0°에서 0) */
  const now = (z: C) => z[1] * Math.cos(wt) + z[0] * Math.sin(wt);
  const I = lineCurrents(state);
  const sum = add(...I);
  const s = now(sum);
  const U = 62;
  const pts = I.reduce<C[]>((p, z) => [...p, add(p[p.length - 1], z)], [[0, 0]]).map(([x, y]): C => [226 + U * x, 72 - U * y]);
  const mid = (k: number): C => [(pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2];
  // 이름은 삼각형의 바깥쪽에 둔다
  const center: C = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
  const off = [0, 1, 2].map((k): C => { const d = [mid(k)[0] - center[0], mid(k)[1] - center[1]]; const n = 15 / Math.hypot(d[0], d[1]); return [d[0] * n, d[1] * n + 4]; });
  return (
    <svg className="viz-svg" viewBox="0 0 360 172" role="img" aria-label="세 도체가 함께 지나는 고리 철심의 단면과, 세 선전류를 이어 그린 벡터">
      <circle cx={96} cy={86} r={70} fill="var(--m-steel)" fillOpacity={0.35} stroke="var(--muted)" />
      <circle cx={96} cy={86} r={50} fill="var(--surface)" stroke="var(--muted)" />
      {Math.abs(s) > 0.06 && <>
        <circle cx={96} cy={86} r={60} fill="none" stroke="var(--accent)" strokeWidth={16 * Math.abs(s)} opacity={0.5} />
        {/* 합이 나오는 쪽(점)이면 반시계 방향 */}
        <Arrow x1={96 + 12 * Math.sign(s)} y1={26} x2={96 - 12 * Math.sign(s)} y2={26} color="var(--accent)" width={3} head={12} />
      </>}
      {AT.map(([x, y], k) => {
        const i = now(I[k]);
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={14} fill="var(--surface)" stroke={COLORS[k]} strokeWidth={3.5} />
            {i > 0.05 && <circle cx={x} cy={y} r={1.5 + 4.5 * i} fill="var(--flow)" />}
            {i < -0.05 && <path d={`M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}`} stroke="var(--flow)" strokeWidth={0.8 - 2 * i} />}
          </g>
        );
      })}
      <Txt x={119} y={64} color={COLORS[0]}>a</Txt><Txt x={75} y={126} color={COLORS[1]}>b</Txt><Txt x={117} y={126} color={COLORS[2]}>c</Txt>
      <path d="M144 76H170M144 84H170M144 92H170" stroke="var(--m-copper)" strokeWidth={4} strokeLinecap="round" />
      <Wire pts={[[170, 76], [186, 76], [186, 120]]} /><Wire pts={[[170, 92], [176, 92], [176, 134], [186, 134]]} />
      <Round x={192} y={132} r={13} mark="R" color={state === 'ground' ? 'var(--accent)' : 'currentColor'} />
      <Txt x={192} y={163}>계전기</Txt>
      {state === 'ground' && <Arrow x1={pts[0][0]} y1={pts[0][1]} x2={pts[3][0]} y2={pts[3][1]} color="var(--accent)" width={3.4} />}
      {I.map((_, k) => <Arrow key={k} x1={pts[k][0]} y1={pts[k][1] + (k === 0 && state === 'ground' ? 6 : 0)} x2={pts[k + 1][0]} y2={pts[k + 1][1] + (k === 0 && state === 'ground' ? 6 : 0)} color={COLORS[k]} width={2.6} />)}
      {state === 'ground' && <text x={(pts[0][0] + pts[3][0]) / 2} y={pts[0][1] - 8} fontSize="13" textAnchor="middle" fill="var(--accent)">{svgSub('I_g')}</text>}
      {/* 지락이면 I_a 의 이름을 합의 화살표에서 먼 아래 오른쪽으로 옮긴다 */}
      {I.map((_, k) => <text key={k} x={k === 0 && state === 'ground' ? (pts[1][0] + pts[3][0]) / 2 : mid(k)[0] + off[k][0]} y={k === 0 && state === 'ground' ? pts[1][1] + 24 : mid(k)[1] + off[k][1]} fontSize="13" textAnchor="middle" fill={COLORS[k]}>{svgSub(`I_${'abc'[k]}`)}</text>)}
      <Txt x={278} y={163} color={size(sum) > 0.01 ? 'var(--accent)' : 'currentColor'}>{size(sum) > 0.01 ? '합 = 새는 전류 I_g' : '합 = 0'}</Txt>
    </svg>
  );
}

/** 세 선을 한 철심에 함께 꿰면 부하가 고르지 않아도 합은 0이고, 땅으로 샌 전류만 철심에 자속을 만든다 */
export default function Zct() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [state, setState] = useState<Zero>('balanced');
  return (
    <FigFrame title="영상변류기 ZCT" host={host}>
      {() => (
        <>
          <Section clock={clock} state={state} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Seg label="선로의 상태" options={STATES} value={state} onChange={setState} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>{NOTE[state]}</p>
            <p className="fig-note">점은 앞으로 나오는 전류, ×는 들어가는 전류다. 새는 전류는 크게 그렸다. 실제로는 부하전류보다 훨씬 작다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
