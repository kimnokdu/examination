import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { useSyncedState } from '../common/useSyncedState';
import { arcPath } from '../common/geom';
import type { VisualBaseProps } from '../types';

type Part = 'groundWire' | 'counterpoise' | 'arrester';
type Props = VisualBaseProps & { part?: Part | string };

const CAPTION: Record<Part, string> = {
  groundWire: '가공지선: 직격뢰를 대신 맞아 전력선을 차폐한다 · 차폐각이 작을수록 보호율이 높다',
  counterpoise: '매설지선: 철탑 접지저항을 낮춰 철탑에서 전력선으로 튀는 역섬락을 막는다',
  arrester: '피뢰기: 기기 가까이에 달아 서지를 제한전압 이하로 누르고 속류를 끊는다',
};
const OPTIONS: { value: Part; label: string }[] = [
  { value: 'groundWire', label: '가공지선' }, { value: 'counterpoise', label: '매설지선' }, { value: 'arrester', label: '피뢰기' },
];
const toPart = (p: string): Part => OPTIONS.find((o) => o.value === p)?.value ?? 'groundWire';

export default function LightningGuard({ part: partProp = 'groundWire' }: Props) {
  const [part, setPart] = useSyncedState<Part>(toPart(partProp));
  const st = (p: Part) => (p === part ? { color: 'var(--accent)', width: 4 } : { color: 'var(--muted)', width: 2 });
  const gw = st('groundWire');
  const cp = st('counterpoise');
  const la = st('arrester');
  const label = (p: Part) => ({ fontSize: p === part ? 15 : 13, fill: p === part ? 'var(--accent)' : 'currentColor' });
  return (
    <Figure
      viewBox="0 0 360 290"
      title="송전선로의 뇌해 방지 설비: 가공지선, 매설지선, 피뢰기"
      caption={CAPTION[part]}
      controls={<Seg label="뇌해 방지 설비" options={OPTIONS} value={part} onChange={setPart} />}
    >
      {/* 지표면 */}
      <line x1={6} y1={232} x2={354} y2={232} stroke="var(--text)" strokeWidth={1.4} />
      {/* 철탑 */}
      <path d="M80 232 L110 42 L140 232 M87 188 L133 188 M93 150 L127 150 M87 188 L127 150 M133 188 L93 150 M80 232 L133 188 M140 232 L87 188" fill="none" stroke="var(--text)" strokeWidth={1.4} />
      <path d="M84 94 H136 M78 136 H142" fill="none" stroke="var(--text)" strokeWidth={2} />
      {/* 차폐각 */}
      <path d="M110 42 L48 190 M110 42 L172 190 M110 42 V84" fill="none" stroke="var(--cc)" strokeWidth={1.2} strokeDasharray="4 3" />
      <path d={arcPath(110, 42, 30, -90, -67.3)} fill="none" stroke="var(--cc)" strokeWidth={1.4} />
      <text x={135} y={72} fontSize="12" fill="var(--cc)">차폐각</text>
      {/* 가공지선 */}
      <line x1={22} y1={42} x2={198} y2={42} stroke={gw.color} strokeWidth={gw.width} />
      <circle cx={110} cy={42} r={4} fill={gw.color} stroke="none" />
      <text x={136} y={33} {...label('groundWire')}>가공지선</text>
      <polygon points="66,4 92,24 84,25 108,40 75,27 83,26 58,8" fill="var(--warn)" stroke="none" />
      <text x={20} y={24} fontSize="12" fill="var(--warn)">직격뢰</text>
      {/* 전력선 */}
      <path d="M88 94 V104 M132 94 V104 M84 136 V146" fill="none" stroke="var(--text)" strokeWidth={1.4} />
      <path d="M132 108 H170 L190 136 H286" fill="none" stroke="var(--pw)" strokeWidth={2} />
      {[[88, 108], [132, 108], [84, 150]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} fill="var(--pw)" stroke="none" />)}
      <text x={200} y={128} fontSize="12" fill="var(--pw)">전력선</text>
      {/* 변압기와 바로 앞의 피뢰기 */}
      <g fill="none" stroke="var(--text)" strokeWidth={1.8}>
        <circle cx={300} cy={136} r={14} />
        <circle cx={320} cy={136} r={14} />
      </g>
      <text x={310} y={112} fontSize="12" textAnchor="middle">변압기</text>
      <circle cx={256} cy={136} r={3.5} fill="var(--pw)" stroke="none" />
      <path d="M256 136 V164 M256 200 V232" fill="none" stroke={la.color} strokeWidth={la.width} />
      <rect x={246} y={164} width={20} height={36} fill="none" stroke={la.color} strokeWidth={la.width} />
      <path d="M256 168 V192 M251 185 L256 193 L261 185" fill="none" stroke={la.color} strokeWidth={1.8} />
      <path d="M244 238 H268 M249 243 H263 M253 248 H259" fill="none" stroke={la.color} strokeWidth={1.8} />
      <text x={274} y={187} {...label('arrester')}>피뢰기</text>
      {/* 매설지선 */}
      <path d="M80 232 V252 H14 M140 232 V252 H206" fill="none" stroke={cp.color} strokeWidth={cp.width} />
      <text x={110} y={274} textAnchor="middle" {...label('counterpoise')}>매설지선</text>
      <text x={146} y={224} fontSize="11" fill="var(--muted)">철탑</text>
    </Figure>
  );
}
