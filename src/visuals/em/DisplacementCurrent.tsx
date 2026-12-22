import { Figure } from '../common/Figure';
import { Seg } from '../common/Seg';
import { Arrow } from '../common/Arrow';
import { useSyncedState } from '../common/useSyncedState';
import { emph } from '../common/geom';
import { isFocus, type VisualBaseProps } from '../types';
import { TiltedLoop } from './TiltedLoop';

type Props = VisualBaseProps & { charging?: boolean };

const Y = 110;
const [PL, PR] = [150, 210]; // 극판 x
const GAP_YS = [80, 98, 122, 140];

export default function DisplacementCurrent({ charging: chProp = true, focus }: Props) {
  const [charging, setCharging] = useSyncedState(chProp);
  const J = emph(focus, 'conduction', 'var(--pw)', 2.4);
  const D = emph(focus, 'displacement', 'var(--cc)', 1.8);
  const H = emph(focus, 'H', 'var(--pw)', 1.8);
  // 'Hgap' 은 극판 사이 고리만, 'H' 는 세 고리 모두 강조한다
  const gapKey = isFocus(focus, 'Hgap') ? 'Hgap' : 'H';
  const Hgap = emph(focus, gapKey, 'var(--pw)', 1.8);
  return (
    <Figure
      viewBox="0 0 360 230"
      title="충전 중인 콘덴서의 전도전류와 변위전류"
      caption={charging
        ? '∇×H = J + ∂D/∂t · 도선은 전도전류, 극판 사이는 변위전류 · 둘 다 자계를 만든다'
        : '충전이 끝나면 D가 변하지 않아 ∂D/∂t = 0 · 전류도 자계도 없다'}
      controls={<Seg label="충전 상태" options={[{ value: true, label: '충전 중' }, { value: false, label: '충전 완료' }]} value={charging} onChange={setCharging} />}
    >
      <path d={`M20 ${Y} H${PL} M${PR} ${Y} H340`} stroke="var(--text)" strokeWidth={2} fill="none" />
      <g stroke="var(--text)" strokeWidth={5}>
        <line x1={PL} y1={65} x2={PL} y2={155} />
        <line x1={PR} y1={65} x2={PR} y2={155} />
      </g>
      <text x={PL - 12} y={68} fontSize="16" textAnchor="middle">+</text>
      <text x={PR + 12} y={68} fontSize="16" textAnchor="middle">−</text>
      {charging ? (
        <g>
          <Arrow x1={24} y1={Y} x2={62} y2={Y} color={J.color} width={J.width + 0.6} head={11} />
          <Arrow x1={104} y1={Y} x2={142} y2={Y} color={J.color} width={J.width + 0.6} head={11} />
          <Arrow x1={296} y1={Y} x2={336} y2={Y} color={J.color} width={J.width + 0.6} head={11} />
          {GAP_YS.map((y) => <Arrow key={y} x1={PL + 4} y1={y} x2={PR - 4} y2={y} color={D.color} width={D.width} dashed head={9} />)}
          {[
            { x: 80, rx: 12, ry: 32, key: 'H', look: H },
            { x: 180, rx: 22, ry: 62, key: gapKey, look: Hgap },
            { x: 270, rx: 12, ry: 32, key: 'H', look: H },
          ].map((l) => (
            <g key={l.x}>
              <TiltedLoop cx={l.x} cy={Y} rx={l.rx} ry={l.ry} color={l.look.color} width={l.look.width} />
              <text x={l.x} y={Y - l.ry - 7} fontSize={isFocus(focus, l.key) ? 16 : 13} textAnchor="middle" fill={l.look.color}>H</text>
            </g>
          ))}
          <text x={80} y={168} fontSize={isFocus(focus, 'conduction') ? 15 : 13} textAnchor="middle" fill={J.color}>전도전류 J</text>
          <text x={280} y={168} fontSize={isFocus(focus, 'conduction') ? 15 : 13} textAnchor="middle" fill={J.color}>전도전류 J</text>
          <text x={180} y={196} fontSize={isFocus(focus, 'displacement') ? 16 : 13} textAnchor="middle" fill={D.color}>∂D/∂t</text>
        </g>
      ) : (
        <g>
          <g opacity={0.45}>
            {GAP_YS.map((y) => <Arrow key={y} x1={PL + 3} y1={y} x2={PR - 3} y2={y} color="var(--cc)" width={1.4} head={8} />)}
          </g>
          <text x={80} y={168} fontSize="13" textAnchor="middle" fill="var(--muted)">i = 0</text>
          <text x={280} y={168} fontSize="13" textAnchor="middle" fill="var(--muted)">i = 0</text>
        </g>
      )}
    </Figure>
  );
}
