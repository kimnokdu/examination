import { Guide, useGuided, type GuideStep } from '../../Guide';
import { FigFrame } from '../../FigFrame';
import { COMMON, parallel } from './mixing.math';

/** 1 m 의 픽셀 */
const S = 0.31;
const CX = 180;
const Y = 62;
const x = (m: number) => CX + m * S;
/** 가공공동지선의 접지 자리 [m]. 변압기 양쪽에 있고, 1 km 지름 안에 6곳 */
const SPOTS = [-450, -300, -140, 140, 300, 450];
const EACH = 150;

const STEPS: (GuideStep & { p: { way: number } })[] = [
  { title: '변압기마다 그 자리에', text: '접지공사는 **변압기의 시설장소마다** 한다(KEC 322.1의 2).', p: { way: 0 } },
  { title: '200 m까지 떼기', text: '그 자리에서 저항값을 얻기 어려우면 **가공 접지도체**를 써서 **200 m까지** 떼어 접지할 수 있다.', p: { way: 1 } },
  { title: '가공공동지선', text: '그것도 어려우면 **가공공동지선**을 건다. 접지는 변압기를 중심으로 **지름 400 m 안** 양쪽에 둔다.', p: { way: 2 } },
  { title: '1 km의 합성저항', text: '**지름 1 km 안**마다 합성 접지저항이 규정값이어야 하고, 접지도체를 떼면 **각각 300 Ω 이하**다.', p: { way: 3 } },
];

const Earth = ({ at, y, color = 'var(--accent)' }: { at: number; y: number; color?: string }) => (
  <g stroke={color} strokeWidth={2} fill="none">
    <path d={`M${at} ${y} V${y + 26} M${at - 9} ${y + 26} H${at + 9} M${at - 6} ${y + 31} H${at + 6} M${at - 3} ${y + 36} H${at + 3}`} />
    <circle cx={at} cy={y} r={2.5} fill={color} />
  </g>
);

/** 접지는 변압기 자리가 원칙이고, 어려우면 200 m 까지 옮기거나 여러 곳을 한 선으로 묶어 나눈다 */
export default function CommonEarth() {
  const { p, guide } = useGuided(STEPS);
  const wide = p.way >= 2;
  const range = p.way === 2 ? COMMON.pairDiameter : COMMON.sumDiameter;
  const sum = parallel(EACH, SPOTS.length);
  return (
    <FigFrame title="접지를 어디에 하나">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 142" role="img" aria-label={`위에서 본 선로. ${STEPS[p.way].title}`}>
            {wide && <rect x={x(-range / 2)} y={Y - 30} width={range * S} height={78} fill="var(--accent)" fillOpacity={0.1} />}
            <line x1={10} y1={Y - 22} x2={350} y2={Y - 22} stroke="var(--m-copper)" strokeWidth={2} />
            <text x={12} y={Y - 36} fontSize="12" fill="var(--muted)">저압 가공전선</text>
            <rect x={CX - 11} y={Y - 34} width={22} height={24} rx={3} fill="var(--surface-2)" stroke="var(--text)" strokeWidth={1.6} />
            <text x={CX} y={Y - 40} fontSize="12" textAnchor="middle" fill="var(--text)">변압기</text>
            {p.way === 0 && <Earth at={CX} y={Y - 10} />}
            {p.way === 1 && (
              <g>
                <path d={`M${CX} ${Y - 10} V${Y} H${x(COMMON.lead)}`} fill="none" stroke="var(--accent)" strokeWidth={2} />
                <Earth at={x(COMMON.lead)} y={Y} />
                <path d={`M${CX} ${Y + 48} H${x(COMMON.lead)} M${CX} ${Y + 42} V${Y + 54} M${x(COMMON.lead)} ${Y + 42} V${Y + 54}`} stroke="var(--text)" fill="none" />
                <text x={(CX + x(COMMON.lead)) / 2} y={Y + 68} fontSize="12" textAnchor="middle" fill="var(--text)">200 m까지</text>
                <text x={CX + 14} y={Y - 7} fontSize="12" fill="var(--accent)">가공 접지도체</text>
              </g>
            )}
            {wide && (
              <g>
                <line x1={10} y1={Y} x2={350} y2={Y} stroke="var(--accent)" strokeWidth={2} />
                <path d={`M${CX} ${Y - 10} V${Y}`} stroke="var(--accent)" strokeWidth={2} />
                {SPOTS.map((m) => <Earth key={m} at={x(m)} y={Y} color={p.way === 3 || Math.abs(m) <= COMMON.pairDiameter / 2 ? 'var(--accent)' : 'var(--muted)'} />)}
                <text x={348} y={Y - 7} fontSize="12" textAnchor="end" fill="var(--accent)">가공공동지선</text>
                <path d={`M${x(-range / 2)} 112 H${x(range / 2)} M${x(-range / 2)} 106 V118 M${x(range / 2)} 106 V118`} stroke="var(--text)" fill="none" />
                <text x={CX} y={134} fontSize="12" textAnchor="middle" fill="var(--text)">{p.way === 2 ? '지름 400 m' : `지름 1 km: ${EACH} Ω × ${SPOTS.length}곳`}</text>
              </g>
            )}
          </svg>
          <div className="fig-body">
            <Guide {...guide} />
            <p className="fig-note" style={{ minHeight: '3.2em' }}>
              {p.way === 3 ? `보기: 6곳이 서로 영향이 없다면 합성 ${sum} Ω 이다. 실제로는 재어서 확인한다.` : '위에서 본 선로다. 접지 기호의 자리만 보고 크기는 보지 않는다.'}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
