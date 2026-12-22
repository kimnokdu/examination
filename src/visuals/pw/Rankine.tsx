import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { useSyncedState } from '../common/useSyncedState';
import type { VisualBaseProps } from '../types';

type Cycle = 'basic' | 'regen' | 'reheat';
type Props = VisualBaseProps & { cycle?: Cycle | string };

const CAPTION: Record<Cycle, string> = {
  basic: '급수펌프 → 보일러 → 과열기 → 터빈 → 복수기 → 다시 급수펌프',
  regen: '재생: 터빈에서 뽑은 증기(추기)로 급수를 데운다 → 복수기에 버리는 열이 준다',
  reheat: '재열: 터빈 중간의 증기를 다시 데워 뒷부분에 보낸다 → 효율이 오르고 습분이 준다',
};
const OPTIONS: { value: Cycle; label: string }[] = [
  { value: 'basic', label: '랭킨(기본)' }, { value: 'regen', label: '재생' }, { value: 'reheat', label: '재열' },
];
const toCycle = (c: string): Cycle => OPTIONS.find((o) => o.value === c)?.value ?? 'basic';

/** 꺾인 배관. 마지막 점에 흐름 방향 화살촉을 붙인다 */
function Pipe({ pts, color, width = 2.4 }: { pts: [number, number][]; color: string; width?: number }) {
  const [x2, y2] = pts[pts.length - 1];
  const [x1, y1] = pts[pts.length - 2];
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 10;
  const [bx, by] = [x2 - h * Math.cos(a), y2 - h * Math.sin(a)];
  const [px, py] = [(h / 2) * Math.sin(a), (h / 2) * Math.cos(a)];
  const line = [...pts.slice(0, -1), [bx, by]];
  return (
    <g>
      <path d={line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')} fill="none" stroke={color} strokeWidth={width} />
      <polygon points={`${x2},${y2} ${bx + px},${by - py} ${bx - px},${by + py}`} fill={color} stroke="none" />
    </g>
  );
}

function Unit({ x, y, w, name, color = 'var(--text)' }: { x: number; y: number; w: number; name: string; color?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={34} rx={4} fill="none" stroke={color} strokeWidth={color === 'var(--text)' ? 1.6 : 3} />
      <text x={x + w / 2} y={y + 22} fontSize="13" textAnchor="middle" fill={color === 'var(--text)' ? 'currentColor' : color}>{name}</text>
    </g>
  );
}

export default function Rankine({ cycle: cycleProp = 'basic' }: Props) {
  const [cycle, setCycle] = useSyncedState<Cycle>(toCycle(cycleProp));
  return (
    <Figure
      viewBox="0 0 360 280"
      title="화력발전의 열 사이클: 랭킨, 재생, 재열"
      caption={CAPTION[cycle]}
      controls={<Seg label="열 사이클" options={OPTIONS} value={cycle} onChange={setCycle} />}
    >
      {/* 물: 복수기 → 급수펌프 → 보일러 */}
      <Pipe pts={[[290, 204], [290, 245], [260, 245]]} color="var(--cc)" />
      {cycle === 'regen' ? (
        <>
          <Pipe pts={[[176, 245], [156, 245]]} color="var(--cc)" />
          <Pipe pts={[[64, 245], [50, 245], [50, 204]]} color="var(--cc)" />
        </>
      ) : (
        <Pipe pts={[[176, 245], [50, 245], [50, 204]]} color="var(--cc)" />
      )}
      {/* 증기: 보일러 → 과열기 → 터빈 → 복수기 */}
      <Pipe pts={[[50, 170], [50, 94]]} color="var(--pw)" />
      <Pipe pts={[[90, 77], [200, 77]]} color="var(--pw)" />
      <Pipe pts={[[269, 101], [269, 170]]} color="var(--pw)" />

      <Unit x={10} y={170} w={80} name="보일러" />
      <Unit x={10} y={60} w={80} name="과열기" />
      <Unit x={250} y={170} w={80} name="복수기" />
      <Unit x={176} y={228} w={84} name="급수펌프" />
      <polygon points="200,65 276,48 276,106 200,89" fill="none" stroke="var(--text)" strokeWidth={1.6} />
      <text x={238} y={82} fontSize="13" textAnchor="middle">터빈</text>
      <line x1={276} y1={77} x2={300} y2={77} stroke="var(--text)" strokeWidth={3} />
      <circle cx={322} cy={77} r={22} fill="none" stroke="var(--text)" strokeWidth={1.6} />
      <text x={322} y={81} fontSize="12" textAnchor="middle">발전기</text>

      {cycle === 'regen' && (
        <>
          <Pipe pts={[[232, 96], [232, 190], [110, 190], [110, 228]]} color="var(--accent)" width={3} />
          <text x={172} y={182} fontSize="12" textAnchor="middle" fill="var(--accent)">추기</text>
          <Unit x={64} y={228} w={92} name="급수가열기" color="var(--accent)" />
        </>
      )}
      {cycle === 'reheat' && (
        <>
          <Pipe pts={[[220, 94], [220, 130], [192, 130]]} color="var(--accent)" width={3} />
          <Pipe pts={[[157, 147], [157, 162], [248, 162], [248, 100]]} color="var(--accent)" width={3} />
          <Unit x={122} y={113} w={70} name="재열기" color="var(--accent)" />
        </>
      )}

      <g fontSize="11">
        <line x1={118} y1={16} x2={140} y2={16} stroke="var(--pw)" strokeWidth={3} />
        <text x={146} y={20}>증기</text>
        <line x1={196} y1={16} x2={218} y2={16} stroke="var(--cc)" strokeWidth={3} />
        <text x={224} y={20}>물</text>
      </g>
    </Figure>
  );
}
