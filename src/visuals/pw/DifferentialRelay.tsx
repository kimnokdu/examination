import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { Arrow } from '../common/Arrow';
import { useSyncedState } from '../common/useSyncedState';
import { emph } from '../common/geom';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { fault?: 'internal' | 'external' | string };

const I1 = 5;

/** 번개 모양 고장 표시. (x, y) 는 가운데 */
const bolt = (x: number, y: number) => `${x + 2},${y - 20} ${x - 9},${y + 3} ${x - 1},${y + 3} ${x - 5},${y + 20} ${x + 10},${y - 5} ${x + 2},${y - 5} ${x + 9},${y - 20}`;

export default function DifferentialRelay({ fault: faultProp = 'internal', focus }: Props) {
  const [fault, setFault] = useSyncedState(faultProp === 'external' ? 'external' : 'internal');
  const internal = fault === 'internal';
  const i2 = internal ? 1 : I1;
  const diff = I1 - i2;
  const trip = diff > 0;
  const ct = emph(focus, 'ct', 'var(--text)', 1.8);
  const relay = emph(focus, 'relay', 'var(--text)', 1.8);
  const ctOn = isFocus(focus, 'ct');
  const relayOn = isFocus(focus, 'relay');
  const boxFill = trip ? 'var(--bad)' : 'none';
  const boxText = trip ? { className: 'on-fill', fill: 'var(--bg)' } : { fill: 'currentColor' };
  return (
    <Figure
      viewBox="0 0 360 260"
      title="변압기 비율차동 계전기의 내부고장과 외부고장"
      caption={internal
        ? `내부고장: i₁ 과 i₂ 가 달라 차전류 ${I1} − ${i2} = ${diff} A → 동작`
        : `외부고장: 들어온 만큼 나가 차전류 ${I1} − ${i2} = 0 → 동작하지 않는다`}
      controls={<Seg label="고장 위치" options={[{ value: 'internal', label: '내부고장' }, { value: 'external', label: '외부고장' }]} value={fault} onChange={setFault} />}
    >
      <path d="M46 45 H143 M217 45 H316" fill="none" stroke="var(--text)" strokeWidth={1.8} />
      <circle cx={30} cy={45} r={16} fill="none" stroke="var(--text)" strokeWidth={1.8} />
      <text x={30} y={49} fontSize="11" textAnchor="middle">전원</text>
      <rect x={316} y={31} width={36} height={28} fill="none" stroke="var(--text)" strokeWidth={1.8} />
      <text x={334} y={49} fontSize="11" textAnchor="middle">부하</text>
      <g fill="none" stroke="var(--text)" strokeWidth={1.8}>
        <circle cx={165} cy={45} r={22} />
        <circle cx={195} cy={45} r={22} />
      </g>
      <text x={180} y={16} fontSize="12" textAnchor="middle">변압기</text>

      {/* CT 2차 회로: 위 도선과 아래 도선 사이에 계전기 */}
      <path d="M96 55 V110 H264 V55 M84 55 V210 H276 V55" fill="none" stroke={ct.color} strokeWidth={ctOn ? 3 : 1.4} />
      <path d="M180 110 V144 M180 184 V210" fill="none" stroke={relay.color} strokeWidth={relayOn ? 3 : 1.4} />
      <circle cx={180} cy={110} r={3} fill="currentColor" stroke="none" />
      <circle cx={180} cy={210} r={3} fill="currentColor" stroke="none" />
      {[{ x: 90, name: 'CT₁' }, { x: 270, name: 'CT₂' }].map((c) => (
        <g key={c.name}>
          <circle cx={c.x} cy={45} r={11} fill="none" stroke={ct.color} strokeWidth={ct.width} />
          <text x={c.x} y={25} fontSize={ctOn ? 15 : 13} textAnchor="middle" fill={ct.color}>{c.name}</text>
        </g>
      ))}

      <polygon points={internal ? bolt(180, 45) : bolt(298, 45)} fill="var(--bad)" stroke="none" />
      <text x={internal ? 180 : 306} y={internal ? 84 : 82} fontSize="12" textAnchor="middle" fill="var(--bad)">{internal ? '내부 고장' : '외부 고장'}</text>

      <Arrow x1={116} y1={110} x2={160} y2={110} color="var(--pw)" width={2.4} />
      <Arrow x1={200} y1={110} x2={244} y2={110} color="var(--pw)" width={2.4} />
      <text x={138} y={103} fontSize="13" textAnchor="middle" fill="var(--pw)">{`i₁ = ${I1} A`}</text>
      <text x={222} y={103} fontSize="13" textAnchor="middle" fill="var(--pw)">{`i₂ = ${i2} A`}</text>
      {trip && <Arrow x1={180} y1={116} x2={180} y2={142} color="var(--bad)" width={2.6} />}
      <text x={190} y={133} fontSize={relayOn ? 14 : 12} fill={trip ? 'var(--bad)' : 'currentColor'}>{`차전류 ${diff} A`}</text>

      {relayOn && <rect x={112} y={140} width={136} height={48} rx={6} fill="none" stroke="var(--accent)" strokeWidth={3} />}
      <rect x={117} y={144} width={126} height={40} rx={4} fill={boxFill} stroke={trip ? 'var(--bad)' : 'var(--text)'} strokeWidth={1.8} />
      <text x={180} y={160} fontSize="12" textAnchor="middle" {...boxText}>비율차동 계전기</text>
      <text x={180} y={177} fontSize="12" textAnchor="middle" {...boxText}>{trip ? '동작 → 차단' : '동작 안 함'}</text>
      <text x={180} y={235} fontSize="11" textAnchor="middle" fill="var(--muted)">i₁, i₂ 는 변압비로 환산한 값</text>
    </Figure>
  );
}
