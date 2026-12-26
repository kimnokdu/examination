import { useRef } from 'react';
import type { Clock } from '../../../motion/clock';
import { Flow } from '../../../motion/Flow';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { FigFrame } from '../../FigFrame';
import { neck } from './force.math';

const [CX, Y0, Y1, A] = [84, 38, 178, 34];
const MID = (Y0 + Y1) / 2;
const [SX, SY] = [258, MID]; // 단면의 중심
/** 높이 y 에서 기둥의 반지름. 목의 반지름이 k */
const half = (y: number, k: number) => A * (1 - (1 - k) * Math.exp(-(((y - MID) / 24) ** 2)));
const side = (k: number, from: number, to: number) => {
  const ys = Array.from({ length: 29 }, (_, i) => from + ((to - from) * i) / 28);
  return `M${ys.map((y) => `${(CX + half(y, k)).toFixed(1)} ${y.toFixed(1)}`).join('L')}L${ys.reverse().map((y) => `${(CX - half(y, k)).toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
};
const stateOf = (q: number) => (q < 0.05 ? '처음' : q < 0.65 ? '오그라듦' : q < 0.8 ? '끊김' : '차오름');
const TEXT: Record<string, string> = {
  처음: '액체 도체에 큰 전류가 아래로 흐른다. 겉의 자계가 전류를 안쪽으로 민다.',
  오그라듦: '조금 가늘어진 곳은 겉의 자계가 더 세져 더 세게 조인다. 그래서 점점 빨리 가늘어진다.',
  끊김: '기둥이 끊겨 전류가 0이 되었다. 자계도 조이는 힘도 사라진다.',
  차오름: '조이는 힘이 없으니 액체가 다시 모인다. 맞닿으면 전류가 또 흘러 같은 일이 되풀이된다.',
};

function Column({ clock }: { clock: Clock }) {
  useTime(clock);
  const q = clock.phase;
  const k = neck(q);
  const r = A * (k ?? 0);
  // 끊긴 뒤에는 두 덩어리가 다시 차올라 한 바퀴의 끝에서 맞닿는다
  const fill = Math.max(0, (q - 0.8) / 0.2);
  const [tip, gap] = [0.12 + 0.88 * fill, 9 * (1 - fill)];
  const len = k === null ? 0 : 13 / k; // 길이 1 m의 겉이 받는 힘: 압력(1/a²) × 둘레(a) 이라 1/a
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 214" role="img" aria-label="큰 전류가 흐르는 액체 도체 기둥의 옆모습과 가는 목의 단면">
        <rect x={CX - 46} y={Y0 - 12} width={92} height={12} fill="var(--m-steel)" />
        <rect x={CX - 46} y={Y1} width={92} height={12} fill="var(--m-steel)" />
        {k === null
          ? <><path d={side(tip, Y0, MID - gap)} fill="var(--m-copper)" fillOpacity={0.6} /><path d={side(tip, MID + gap, Y1)} fill="var(--m-copper)" fillOpacity={0.6} /></>
          : <><path d={side(k, Y0, Y1)} fill="var(--m-copper)" fillOpacity={0.6} /><Flow d={`M${CX} ${Y0 + 4}V${Y1 - 4}`} at={clock.t * 40} /></>}
        {k !== null && ([1, -1] as const).map((s) => <Arrow key={s} x1={CX + s * (r + len)} y1={MID} x2={CX + s * r} y2={MID} color="var(--force)" width={3} head={9} />)}
        {k !== null && (
          <>
            <circle cx={SX} cy={SY} r={r} fill="var(--m-copper)" fillOpacity={0.6} />
            <path d={`M${SX - 4} ${SY - 4}L${SX + 4} ${SY + 4}M${SX - 4} ${SY + 4}L${SX + 4} ${SY - 4}`} stroke="var(--flow)" strokeWidth={2} fill="none" />
            <circle cx={SX} cy={SY} r={62} fill="none" stroke="var(--ph-b)" strokeWidth={1.8} />
            {/* 뒤로 들어가는 전류의 자계는 시계 방향으로 돈다 */}
            {[45, 135, 225, 315].map((d) => { const f = (d * Math.PI) / 180; const [x, y] = [SX + 62 * Math.cos(f), SY - 62 * Math.sin(f)]; const [dx, dy] = [Math.sin(f), Math.cos(f)]; return <path key={d} d={`M${x + 7 * dx} ${y + 7 * dy}L${x - 5 * dx - 5 * dy} ${y - 5 * dy + 5 * dx}L${x - 5 * dx + 5 * dy} ${y - 5 * dy - 5 * dx}Z`} fill="var(--ph-b)" />; })}
            {[0, 60, 120, 180, 240, 300].map((d) => { const f = (d * Math.PI) / 180; const [c, s] = [Math.cos(f), -Math.sin(f)]; return <Arrow key={d} x1={SX + (r + len) * c} y1={SY + (r + len) * s} x2={SX + r * c} y2={SY + r * s} color="var(--force)" width={2.4} head={8} />; })}
          </>
        )}
        <g fontSize="12">
          <text x={CX} y={16} textAnchor="middle" fill="var(--flow)">{k === null ? '전류 0' : '전류가 아래로'}</text>
          <text x={CX} y={208} textAnchor="middle" fill="var(--muted)">옆모습</text>
          <text x={SX} y={208} textAnchor="middle" fill="var(--muted)">{k === null ? '끊겨서 전류도 자계도 없다' : '목의 단면, 위에서 본 모습'}</text>
        </g>
      </svg>
      <p className="legend-row"><span style={{ color: 'var(--force)' }}>■ 화살표: 조이는 힘</span> <span style={{ color: 'var(--ph-b)' }}>■ 고리: 자계의 방향</span></p>
      <TimeBar clock={clock} format={stateOf} label="시간" />
      <p className="fig-note">{TEXT[stateOf(q)]}</p>
    </>
  );
}

/** 전류가 만든 자계가 그 전류를 안으로 조이고, 가늘어진 곳을 더 세게 조여 끝내 끊는다 */
export default function Pinch() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(9, host);
  return (
    <FigFrame title="핀치 효과" host={host}>
      {() => (
        <div className="fig-body">
          <Column clock={clock} />
          <p className="legend-row">화살표의 길이는 기둥 1 m의 겉이 받는 힘을 모두 더한 크기로, 반지름에 반비례한다. 전류의 크기는 끊길 때까지 그대로라고 보았다. 빠르기는 실제와 다르다.</p>
        </div>
      )}
    </FigFrame>
  );
}
