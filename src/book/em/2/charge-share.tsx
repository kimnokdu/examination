import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { Flow } from '../../../motion/Flow';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { share, type Join } from './join.math';

const KINDS = [{ value: 'parallel', label: '병렬' }, { value: 'series', label: '직렬' }] as const;
const PAIRS = [{ value: 0, label: '2 μF와 6 μF' }, { value: 1, label: '3 μF와 6 μF' }, { value: 2, label: '2 μF와 2 μF' }] as const;
const C = [[2, 6], [3, 6], [2, 2]] as const;
const VOLT = 12;
/** 알 하나의 전하 [μC]. 세 짝 모두 다 차면 알의 수가 정수가 된다 */
const PER = 6;
const num = (v: number) => String(Number(v.toFixed(1)));
const charged = (phase: number) => (phase < 0.7 ? (1 - Math.exp((-5 * phase) / 0.7)) / (1 - Math.exp(-5)) : 1);

/** 판 한 쌍과 그 안쪽에 쌓인 전하 알. y 는 위 판 */
function Plates({ x, y, q }: { x: number; y: number; q: number }) {
  const n = Math.round(q / PER);
  return (
    <g>
      <path d={`M${x - 46} ${y}H${x + 46}M${x - 46} ${y + 24}H${x + 46}`} stroke="var(--text)" strokeWidth={3} fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const cx = x + (i - (n - 1) / 2) * 7.4;
        return (
          <g key={i}>
            <circle cx={cx} cy={y + 6} r={2.8} fill="var(--pole-n)" />
            <circle cx={cx} cy={y + 18} r={2.8} fill="var(--pole-s)" />
          </g>
        );
      })}
    </g>
  );
}

/** 병렬은 전압이 같아 전하가 용량대로 나뉘고, 직렬은 전하가 같아 전압이 용량에 반비례해 나뉜다 */
export default function ChargeShare() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  useTime(clock);
  const [kind, setKind] = useState<Join>('parallel');
  const [pair, setPair] = useState(0);
  const [c1, c2] = C[pair];
  const g = charged(clock.phase);
  const s = share(kind, c1, c2, VOLT);
  const flow = (d: string, q: number) => (g < 0.99 ? <Flow d={d} at={g * q * 1.6} /> : null);
  const battery = (
    <g stroke="var(--text)" fill="none">
      <path d="M22 104H50" strokeWidth={2.5} />
      <path d="M29 116H43" strokeWidth={5} />
      <text x={18} y={100} fontSize="14" stroke="none" fill="var(--pole-n)" textAnchor="end">+</text>
      <text x={4} y={136} fontSize="12" stroke="none" fill="var(--text)">{`${VOLT} V`}</text>
    </g>
  );
  return (
    <FigFrame title="전하가 나뉘는 방식" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 234" role="img" aria-label={`${kind === 'parallel' ? '병렬' : '직렬'}로 이은 두 콘덴서가 충전되는 회로`}>
            {kind === 'parallel' ? (
              <>
                <path d="M36 104V36H282M162 36V92M282 36V92M162 116V180M282 116V180M282 180H36V116" stroke="var(--muted)" strokeWidth={1.5} fill="none" />
                {flow('M36 104V36H162', s.q1 + s.q2)}
                {flow('M162 36H282V92', s.q2)}
                {flow('M162 36V92', s.q1)}
                {flow('M162 116V180', s.q1)}
                {flow('M282 116V180H162', s.q2)}
                {flow('M162 180H36V116', s.q1 + s.q2)}
                <Plates x={162} y={92} q={s.q1 * g} />
                <Plates x={282} y={92} q={s.q2 * g} />
                {([[162, c1, s.v1, s.q1, 1], [282, c2, s.v2, s.q2, 2]] as const).map(([x, c, v, q, i]) => (
                  <g key={i} fontSize="13" fill="var(--text)">
                    <text x={x + 8} y={66}>{svgSub(`C_${i} = ${c} μF`)}</text>
                    <text x={x} y={202} textAnchor="middle">{svgSub(`V_${i} = ${num(v * g)} V`)}</text>
                    <text x={x} y={220} textAnchor="middle">{svgSub(`Q_${i} = ${num(q * g)} μC`)}</text>
                  </g>
                ))}
              </>
            ) : (
              <>
                <rect x={124} y={68} width={112} height={88} rx={8} fill="none" stroke="var(--accent)" strokeWidth={1.4} strokeDasharray="5 4" />
                <path d="M36 104V30H180V52M180 76V148M180 172V194H36V116" stroke="var(--muted)" strokeWidth={1.5} fill="none" />
                {flow('M36 104V30H180V52', s.Q)}
                {flow('M180 76V148', s.Q)}
                {flow('M180 172V194H36V116', s.Q)}
                <Plates x={180} y={52} q={s.q1 * g} />
                <Plates x={180} y={148} q={s.q2 * g} />
                <g fontSize="13" fill="var(--text)">
                  <text x={246} y={54}>{svgSub(`C_1 = ${c1} μF`)}</text>
                  <text x={246} y={72}>{svgSub(`V_1 = ${num(s.v1 * g)} V`)}</text>
                  <text x={246} y={90}>{svgSub(`Q_1 = ${num(s.q1 * g)} μC`)}</text>
                  <text x={246} y={150}>{svgSub(`C_2 = ${c2} μF`)}</text>
                  <text x={246} y={168}>{svgSub(`V_2 = ${num(s.v2 * g)} V`)}</text>
                  <text x={246} y={186}>{svgSub(`Q_2 = ${num(s.q2 * g)} μC`)}</text>
                  <text x={116} y={108} textAnchor="end" fill="var(--accent)">끊긴 섬</text>
                  <text x={116} y={126} textAnchor="end" fill="var(--accent)">전하의 합 0</text>
                </g>
              </>
            )}
            {battery}
          </svg>
          <Seg label="잇는 방법" options={KINDS} value={kind} onChange={setKind} />
          <Seg label="두 콘덴서" options={PAIRS} value={pair} onChange={setPair} />
          <TimeBar clock={clock} format={(q) => `${Math.round(charged(q) * 100)}%`} label="충전" />
          <p className="legend-row"><span><i style={{ background: 'var(--pole-n)' }} />+전하</span><span><i style={{ background: 'var(--pole-s)' }} />−전하</span><span><i style={{ background: 'var(--flow)' }} />전선의 점은 전류</span></p>
          <p className="fig-note">알 하나는 {PER} μC이다. 전원이 내보낸 전하는 {num(s.Q * g)} μC이고, 합성 용량은 {num(s.C)} μF다. 충전되는 빠르기는 느리게 보인 것이다.</p>
        </div>
      )}
    </FigFrame>
  );
}
