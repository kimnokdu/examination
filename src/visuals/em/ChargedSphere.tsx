import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Arrow } from '../common/Arrow';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph, emphKeep, f1, f2, polar } from '../common/geom';
import { sphereField, spherePotential } from '../math/em';
import { isFocus, type VisualBaseProps } from '../types';

/** r: 중심에서 본 거리(반지름 a 의 배수) */
type Props = VisualBaseProps & { r?: number };

const [CX, CY, A] = [104, 84, 46]; // 구의 중심과 반지름. 아래 그래프의 가로 눈금과 같다
const s = makeScale({ x0: CX, x1: CX + 5 * A, y0: 178, y1: 250 }, [0, 5], [0, 1.1]);

export default function ChargedSphere({ r: rProp = 0.5, focus }: Props) {
  const [r, setR] = useSyncedState(rProp);
  const [E, V] = [sphereField(r), spherePotential(r)];
  const e = emphKeep(focus, 'E', 'var(--cc)', 2.2);
  const v = emphKeep(focus, 'V', 'var(--warn)', 2.2);
  const surface = emph(focus, 'surface', 'var(--text)', 1.8);
  const [eOn, vOn, sOn] = ['E', 'V', 'surface'].map((k) => isFocus(focus, k));
  const mark = s.x(r);
  return (
    <Figure
      viewBox="0 0 360 290"
      title="대전된 도체구 안팎의 전계와 전위"
      caption={r < 1
        ? `r = ${f1(r)}a (내부): E = 0 · V = Q/4πε₀a (표면과 같다)`
        : `r = ${f1(r)}a (${r === 1 ? '표면' : '외부'}): E = 표면의 ${f2(E)}배 · V = 표면의 ${f2(V)}배`}
      controls={<Slider label="중심에서의 거리 r" min={0} max={5} step={0.1} value={r} onChange={setR} format={(x) => `${f1(x)}a`} />}
    >
      <path d={`M${mark} ${CY} V${s.box.y1}`} stroke="var(--ok)" strokeWidth={1.4} strokeDasharray="5 3" />
      <circle cx={CX} cy={CY} r={A} fill="none" stroke={surface.color} strokeWidth={surface.width} />
      {Array.from({ length: 6 }, (_, i) => {
        const deg = 30 + 60 * i;
        const [x, y] = polar(CX, CY, A, deg);
        const [x1, y1] = polar(CX, CY, A + 7, deg);
        const [x2, y2] = polar(CX, CY, A + 32, deg);
        return (
          <g key={deg}>
            <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={e.color} width={e.width} head={8} />
            <circle cx={x} cy={y} r={5} fill="var(--bad)" stroke="none" />
            <path d={`M${x - 3} ${y} H${x + 3} M${x} ${y - 3} V${y + 3}`} stroke="var(--bg)" strokeWidth={1.5} />
          </g>
        );
      })}
      <text x={CX - 21} y={CY - 5} fontSize={eOn ? 14 : 12} textAnchor="middle" fill={e.color}>E = 0</text>
      <text x={CX - 21} y={CY + 15} fontSize={vOn ? 13 : 12} textAnchor="middle" fill={v.color}>V 일정</text>

      <path d={`M${s.x(1)} ${CY} V${s.box.y1}`} stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 4" />
      <Arrow x1={CX} y1={CY} x2={mark} y2={CY} color="var(--ok)" width={2} head={8} />
      <circle cx={CX} cy={CY} r={2.5} fill="currentColor" stroke="none" />

      <Axes s={s} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, 0.5, 1]} xLabel="중심에서의 거리 r" fmtX={(x) => (x === 0 ? '0' : x === 1 ? 'a' : `${x}a`)} />
      <text x={CX - 16} y={s.y(1) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">표면 값</text>
      <path d={`M${s.x(0)} ${s.y(0)} H${s.x(1)} V${s.y(1)} ${s.path(sphereField, 1).replace('M', 'L')}`} fill="none" stroke={e.color} strokeWidth={e.width} />
      <path d={s.path(spherePotential)} fill="none" stroke={v.color} strokeWidth={v.width} />
      <circle cx={mark} cy={s.y(E)} r={4} fill={e.color} stroke="none" />
      <circle cx={mark} cy={s.y(V)} r={4} fill={v.color} stroke="none" />
      {sOn && <circle cx={s.x(1)} cy={s.y(1)} r={7} fill="none" stroke="var(--accent)" strokeWidth={3} />}
      <text x={350} y={24} fontSize={sOn ? 15 : 12} textAnchor="end" fill={sOn ? 'var(--accent)' : 'currentColor'}>표면 전위 V = Q/4πε₀a</text>
      <text x={350} y={46} fontSize="12" textAnchor="end" fill={v.color}>V: 안에서 일정, 밖에서 1/r</text>
      <text x={350} y={64} fontSize="12" textAnchor="end" fill={e.color}>E: 안에서 0, 밖에서 1/r²</text>
    </Figure>
  );
}
