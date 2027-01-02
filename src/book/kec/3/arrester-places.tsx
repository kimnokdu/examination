import { Guide, useGuided, type GuideStep } from '../../Guide';
import { FigFrame } from '../../FigFrame';

const STEPS: (GuideStep & { p: { at: number } })[] = [
  { title: '발전소·변전소의 출입구', text: '**발전소·변전소** 또는 이에 준하는 장소의 **가공전선 인입구와 인출구**에 둔다.', p: { at: 1 } },
  { title: '특고압 배전용 변압기', text: '특고압 가공전선로에 접속하는 **배전용 변압기**(341.2)는 **특고압측과 고압측** 모두에 둔다.', p: { at: 2 } },
  { title: '수용장소 인입구', text: '**고압·특고압 가공전선로**에서 공급받는 **수용장소의 인입구**에 둔다.', p: { at: 3 } },
  { title: '가공과 지중이 만나는 곳', text: '**가공전선로와 지중전선로가 접속되는 곳**에 둔다.', p: { at: 4 } },
  { title: '접지저항 10 Ω', text: '고압·특고압 전로의 피뢰기 접지저항은 **10 Ω 이하**다. 조건을 갖춘 고압 가공전선로의 일부만 더 커도 된다.', p: { at: 5 } },
];
const LINE = 34;
/** 지표면 */
const GROUND = 168;
const NUM = ['①', '②', '③', '④'];

/** 선 위의 점에서 대지로 내리는 피뢰기 */
function Arrester({ x, y, on, name }: { x: number; y: number; on: boolean; name?: string }) {
  const color = on ? 'var(--accent)' : 'var(--muted)';
  return (
    <g stroke={color} fill="none" strokeWidth={on ? 2.6 : 1.4}>
      <path d={`M${x} ${y} V${y + 12} M${x} ${y + 40} V${y + 50} M${x - 8} ${y + 50} H${x + 8} M${x - 5} ${y + 54} H${x + 5}`} />
      <rect x={x - 7} y={y + 12} width={14} height={28} />
      <path d={`M${x} ${y + 16} V${y + 32} M${x - 4} ${y + 27} L${x} ${y + 33} L${x + 4} ${y + 27}`} />
      {name && <text x={x} y={y + 70} fontSize="14" textAnchor="middle" fill={color} stroke="none">{name}</text>}
    </g>
  );
}
const Box = ({ x, w, label }: { x: number; w: number; label: string }) => (
  <g>
    <rect x={x} y={LINE - 16} width={w} height={32} rx={3} fill="var(--surface-2)" stroke="var(--text)" strokeWidth={1.4} />
    <text x={x + w / 2} y={LINE + 4} fontSize="12" textAnchor="middle" fill="var(--text)">{label}</text>
  </g>
);

/** 피뢰기는 서지가 선을 타고 들어오는 길목, 곧 기기 바로 앞에 둔다 */
export default function ArresterPlaces() {
  const { p, guide } = useGuided(STEPS);
  const on = (n: number) => p.at === n || p.at === 5;
  return (
    <FigFrame title="피뢰기를 두는 곳">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 210" role="img" aria-label={`전력 계통에서 피뢰기를 두는 곳. ${STEPS[p.at - 1].title}`}>
            <path d={`M60 ${LINE} H140 M188 ${LINE} H300`} stroke="var(--m-copper)" strokeWidth={2.4} fill="none" />
            <path d={`M244 ${LINE} V${LINE + 52}`} stroke="var(--m-copper)" strokeWidth={2.4} />
            <path d={`M244 ${LINE + 52} V186 H340`} stroke="var(--m-copper)" strokeWidth={2.4} strokeDasharray="6 4" fill="none" />
            <line x1={6} y1={GROUND} x2={344} y2={GROUND} stroke="var(--muted)" strokeWidth={1.2} />
            <Box x={8} w={52} label="변전소" />
            <Box x={140} w={48} label="변압기" />
            <Box x={300} w={54} label="수용장소" />
            <text x={100} y={LINE - 8} fontSize="12" textAnchor="middle" fill="var(--muted)">특고압</text>
            <text x={216} y={LINE - 8} fontSize="12" textAnchor="middle" fill="var(--muted)">고압</text>
            <text x={338} y={203} fontSize="12" textAnchor="end" fill="var(--muted)">지중전선로</text>
            <Arrester x={76} y={LINE} on={on(1)} name={NUM[0]} />
            <Arrester x={124} y={LINE} on={on(2)} name={NUM[1]} />
            <Arrester x={204} y={LINE} on={on(2)} name={NUM[1]} />
            <Arrester x={284} y={LINE} on={on(3)} name={NUM[2]} />
            <g>
              <path d={`M244 ${LINE + 52} H262`} stroke="var(--m-copper)" strokeWidth={2} />
              <Arrester x={262} y={LINE + 52} on={on(4)} name={NUM[3]} />
            </g>
          </svg>
          <div className="fig-body">
            <Guide {...guide} />
            <p className="fig-note" style={{ minHeight: '3.2em' }}>{p.at === 5 ? '직접 접속하는 전선이 짧거나 기기가 보호범위 안이면 생략할 수 있다.' : '기기를 지키도록 선이 들어오고 나가는 길목에 둔다. 접지 기호의 자리는 간단히 그렸다.'}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
