import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { useSyncedState } from '../common/useSyncedState';
import { emph, rad } from '../common/geom';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { phase?: number };

const AY = 125;
const [X0, X1] = [70, 270];
const LAMBDA = 165;
const AE = 62;
const [HX, HY] = [-0.6 * 37, 0.8 * 37]; // +H 최댓값의 방향·크기(왼쪽 아래 = 보는 사람 쪽)

export default function PlaneWave({ phase: phProp = 0, focus }: Props) {
  const [phase, setPhase] = useSyncedState(phProp);
  const E = emph(focus, 'E', 'var(--cc)', 2.4);
  const H = emph(focus, 'H', 'var(--pw)', 2.4);
  const dir = emph(focus, 'dir', 'var(--muted)', 1.6);
  const value = (x: number) => Math.sin(((x - X0) / LAMBDA) * 2 * Math.PI - rad(phase));
  const ePoint = (x: number): [number, number] => [x, AY - AE * value(x)];
  const hPoint = (x: number): [number, number] => [x + HX * value(x), AY + HY * value(x)];
  const path = (p: (x: number) => [number, number]) =>
    Array.from({ length: 141 }, (_, i) => p(X0 + ((X1 - X0) * i) / 140)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const stems = Array.from({ length: (X1 - X0) / 12.5 + 1 }, (_, i) => X0 + i * 12.5);
  const stem = (p: (x: number) => [number, number], color: string, on: boolean) => stems.map((x) => {
    const [px, py] = p(x);
    return <line key={x} x1={x} y1={AY} x2={px} y2={py} stroke={color} strokeWidth={on ? 1.8 : 1} opacity={0.6} />;
  });
  return (
    <Figure
      viewBox="0 0 360 240"
      title="평면 전자파의 전계와 자계"
      caption="E ⊥ H, 같은 위상 · 진행 방향 = E × H · E/H = 120π ≈ 377 Ω (진공)"
      controls={<Slider label="시간(위상)" min={0} max={360} step={15} value={phase} onChange={setPhase} format={(v) => `${v}°`} />}
    >
      {/* 좌표축: E 는 위, H 는 보는 사람 쪽(왼쪽 아래) */}
      <Arrow x1={X0} y1={AY} x2={X0} y2={42} color={E.color} width={1.4} />
      <Arrow x1={X0} y1={AY} x2={X0 - 0.6 * 80} y2={AY + 0.8 * 80} color={H.color} width={1.4} />
      <text x={X0} y={34} fontSize={isFocus(focus, 'E') ? 18 : 14} textAnchor="middle" fill={E.color}>E</text>
      <text x={8} y={203} fontSize={isFocus(focus, 'H') ? 18 : 14} fill={H.color}>H</text>
      {stem(hPoint, H.color, isFocus(focus, 'H'))}
      {stem(ePoint, E.color, isFocus(focus, 'E'))}
      <Arrow x1={24} y1={AY} x2={352} y2={AY} color={dir.color} width={dir.width} head={12} />
      <path d={path(hPoint)} fill="none" stroke={H.color} strokeWidth={H.width} />
      <path d={path(ePoint)} fill="none" stroke={E.color} strokeWidth={E.width} />
      {['진행 방향', 'E×H'].map((t, i) => (
        <text key={t} x={354} y={AY - 27 + i * 17} fontSize={isFocus(focus, 'dir') ? 15 : 13} textAnchor="end" fill={dir.color}>{t}</text>
      ))}
    </Figure>
  );
}
