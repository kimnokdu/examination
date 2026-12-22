import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { HBar } from '../common/HBar';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2 } from '../common/geom';
import { waveImpedancePi, waveSpeed } from '../math/em';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { eps?: number; mu?: number };

const X0 = 20;
const VACUUM = 270; // 같은 시간 동안 진공에서 간 거리(px)
const PERIODS = 3;
const num = (v: number) => String(Number(v.toFixed(1)));

/** 길이 len 안에 3주기를 담은 파형 */
const wave = (len: number, y: number) =>
  Array.from({ length: 121 }, (_, i) => `${i ? 'L' : 'M'}${(X0 + (len * i) / 120).toFixed(1)} ${(y - 11 * Math.sin((i / 120) * PERIODS * 2 * Math.PI)).toFixed(1)}`).join(' ');

export default function WaveMedium({ eps: epsProp = 4, mu: muProp = 1, focus }: Props) {
  const [eps, setEps] = useSyncedState(epsProp);
  const [mu, setMu] = useSyncedState(muProp);
  const v = waveSpeed(eps, mu);
  const eta = waveImpedancePi(eps, mu);
  const speed = emph(focus, 'speed', 'var(--cc)', 2);
  const imp = emph(focus, 'impedance', 'var(--warn)', 2);
  const rows = [
    { name: '진공', v: waveSpeed(1, 1), eta: waveImpedancePi(1, 1), top: 16, barY: 168 },
    { name: '매질', v, eta, top: 78, barY: 196 },
  ];
  return (
    <Figure
      viewBox="0 0 360 230"
      title="진공과 매질에서의 전자파 속도와 고유임피던스"
      caption={`v = 3×10⁸/√(${eps}×${mu}) = ${f2(v / 1e8)}×10⁸ m/s · η = 120π√(${mu}/${eps}) = ${num(eta)}π Ω`}
      controls={
        <>
          <Slider label="비유전율 εₛ" min={1} max={9} step={1} value={eps} onChange={setEps} />
          <Slider label="비투자율 μₛ" min={1} max={4} step={1} value={mu} onChange={setMu} />
        </>
      }
    >
      <path d={`M${X0 + VACUUM} 24 V62 M${X0 + VACUUM} 86 V120`} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" fill="none" />
      {rows.map((r) => {
        const len = (VACUUM * r.v) / waveSpeed(1, 1);
        const y = r.top + 20;
        return (
          <g key={r.name}>
            <text x={X0} y={r.top} fontSize="13">{r.name}</text>
            <text x={350} y={r.top} fontSize={isFocus(focus, 'speed') ? 15 : 13} textAnchor="end" fill={speed.color}>{`${(r.v / 1e8).toFixed(1)}×10⁸ m/s`}</text>
            <path d={wave(len, y)} fill="none" stroke={speed.color} strokeWidth={speed.width} />
            <Arrow x1={X0 + len / 2} y1={y + 20} x2={X0 + len} y2={y + 20} color={speed.color} width={speed.width} head={8} />
            <Arrow x1={X0 + len / 2} y1={y + 20} x2={X0} y2={y + 20} color={speed.color} width={speed.width} head={8} />
          </g>
        );
      })}
      <text x={350} y={136} fontSize="11" textAnchor="end" fill="var(--muted)">↔ 같은 시간 동안 간 거리(3주기)</text>
      <text x={X0} y={156} fontSize="13" fill={imp.color}>고유임피던스 η</text>
      {rows.map((r) => (
        <HBar key={r.name} x={60} y={r.barY} name={r.name} value={`${num(r.eta)}π Ω`} width={r.eta * 0.8} color={imp.color} h={isFocus(focus, 'impedance') ? 20 : 16} />
      ))}
    </Figure>
  );
}
