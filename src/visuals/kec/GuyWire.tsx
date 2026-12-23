import { Figure } from '../common/Figure';
import { emph } from '../common/geom';
import { isFocus, type VisualBaseProps } from '../types';

const GROUND = 230;
const [PX, TOP, GY, MX, AX, AY] = [80, 50, 84, 250, 325, 252];

export default function GuyWire({ focus }: VisualBaseProps) {
  const guy = emph(focus, 'guy', 'var(--pw)', 2.2);
  const strand = emph(focus, 'strand', 'var(--pw)', 1.6);
  const base = emph(focus, 'base', 'var(--muted)', 1.6);
  const wire = emph(focus, 'wire', 'var(--cc)', 2.2);
  const road = emph(focus, 'road', 'var(--muted)', 1.4);
  const size = (key: string, n: number) => (isFocus(focus, key) ? n + 2 : n);
  return (
    <Figure
      viewBox="0 0 360 290"
      title="도로를 횡단하는 지지선과 지지물의 안전율"
      caption="지지선(옛 용어 지선) 2.5 · 지지물 기초 2 · 고압 경동선 2.2 — 4.31 kN 이 따라붙는 쪽이 지지선"
    >
      <rect x={120} y={GROUND} width={95} height={9} fill="var(--muted)" fillOpacity={0.45} />
      <line x1={0} y1={GROUND} x2={360} y2={GROUND} stroke="currentColor" strokeWidth={1.4} />
      <text x={168} y={224} fontSize="11" textAnchor="middle" fill="var(--muted)">도로</text>

      <rect x={PX - 15} y={240} width={30} height={26} fill="var(--muted)" fillOpacity={0.3} stroke={base.color} strokeWidth={base.width} />
      <line x1={PX} y1={TOP} x2={PX} y2={262} stroke="currentColor" strokeWidth={6} />
      <text x={PX + 22} y={260} fontSize={size('base', 11)} fill={isFocus(focus, 'base') ? base.color : 'currentColor'}>기초 안전율 2 이상</text>

      {/* 가공전선은 왼쪽으로 당기고, 지지선은 오른쪽에서 버틴다 */}
      <path d={`M${PX} 54 Q40 58 0 46`} fill="none" stroke={wire.color} strokeWidth={wire.width} />
      <text x={4} y={14} fontSize={size('wire', 11)} fill={wire.color}>경동선 안전율 2.2 이상</text>

      <line x1={MX} y1={GY} x2={MX} y2={244} stroke="currentColor" strokeWidth={4} />
      <path d={`M${PX} ${GY} H${MX} L${AX} ${AY}`} fill="none" stroke={guy.color} strokeWidth={guy.width} />
      <line x1={AX - 12} y1={AY + 5} x2={AX + 12} y2={AY - 5} stroke={guy.color} strokeWidth={6} />
      <text x={170} y={36} textAnchor="middle" fontSize={size('guy', 13)} fontWeight={700} fill={guy.color}>지지선</text>
      <text x={170} y={54} textAnchor="middle" fontSize={size('guy', 11)} fill={guy.color}>안전율 2.5 이상</text>
      <text x={170} y={72} textAnchor="middle" fontSize={size('guy', 11)} fill={guy.color}>인장하중 4.31 kN 이상</text>

      <circle cx={322} cy={23} r={21} fill="none" stroke={strand.color} strokeWidth={strand.width} />
      {[[322, 15], [314.5, 28], [329.5, 28]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={7.5} fill={strand.color} />)}
      <text x={356} y={58} fontSize={size('strand', 11)} textAnchor="end" fill={strand.color}>소선 3가닥 이상</text>
      <text x={356} y={73} fontSize="11" textAnchor="end" fill={strand.color}>지름 2.6 mm 이상</text>

      <path d={`M98 ${GY} V${GROUND} M93 ${GY} H103 M93 ${GROUND} H103`} fill="none" stroke={road.color} strokeWidth={road.width} />
      <text x={106} y={142} fontSize={size('road', 13)} fontWeight={700} fill={isFocus(focus, 'road') ? road.color : 'currentColor'}>5 m 이상</text>
      <text x={106} y={161} fontSize="11" fill={isFocus(focus, 'road') ? road.color : 'var(--muted)'}>부득이하고 교통에</text>
      <text x={106} y={175} fontSize="11" fill={isFocus(focus, 'road') ? road.color : 'var(--muted)'}>지장이 없으면 4.5 m</text>
    </Figure>
  );
}
