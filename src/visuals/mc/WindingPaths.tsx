import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Seg } from '../common/Seg';
import { Arrow } from '../common/Arrow';
import { useSyncedState } from '../common/useSyncedState';
import { emph, f2 } from '../common/geom';
import { conductorEmf, dcEmf } from '../math/machine';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { p?: number; Z?: number; phi?: number; N?: number; winding?: 'lap' | 'wave' | string };

const [TOP, BOT] = [44, 196];
const [LEFT, RIGHT] = [28, 272];
const num = (v: number) => String(Math.round(v * 10) / 10);

export default function WindingPaths({ p = 4, Z = 500, phi = 0.01, N: nProp = 1200, winding = 'lap', focus }: Props) {
  const [w, setW] = useSyncedState<'lap' | 'wave'>(winding === 'wave' ? 'wave' : 'lap');
  const [N, setN] = useSyncedState(nProp);
  const a = w === 'lap' ? p : 2;
  const E = dcEmf(p, Z, phi, N, a);
  const pathsOn = isFocus(focus, 'paths');
  const eOn = isFocus(focus, 'E');
  const path = emph(focus, 'paths', 'currentColor', 1.6);
  const dim = emph(focus, 'E', 'var(--cc)', 1.6);
  // 회로가 몇 개든 전체 폭은 같다
  const slot = (RIGHT - LEFT) / a;
  const boxW = Math.min(48, slot - 6);
  return (
    <Figure
      viewBox="0 0 360 260"
      title="직류기 전기자의 병렬회로"
      caption={`도체 1개 pφN/60 = ${f2(conductorEmf(p, phi, N))} V × 한 회로의 도체 ${Z}/${a} = ${num(Z / a)}개 → E = ${num(E)} V`}
      controls={
        <>
          <Seg label="권선법" options={[{ value: 'lap', label: '중권 (a = p)' }, { value: 'wave', label: '파권 (a = 2)' }]} value={w} onChange={setW} />
          <Slider label="회전수 N" min={600} max={1800} step={100} value={N} onChange={setN} format={(v) => `${v} rpm`} />
        </>
      }
    >
      <text x={(LEFT + RIGHT) / 2} y={TOP - 12} fontSize="13" textAnchor="middle">＋ 브러시</text>
      <text x={(LEFT + RIGHT) / 2} y={BOT + 22} fontSize="13" textAnchor="middle">− 브러시</text>
      <path d={`M${LEFT} ${TOP} H${RIGHT} M${LEFT} ${BOT} H${RIGHT}`} fill="none" stroke="currentColor" strokeWidth={3} />
      {Array.from({ length: a }, (_, i) => {
        const cx = LEFT + slot * (i + 0.5);
        const coil = `M${cx} 56 ${Array.from({ length: 4 }, () => 'a6 5 0 0 1 0 10').join(' ')}`;
        return (
          <g key={i}>
            <path d={`M${cx} ${TOP} V56 M${cx} 96 V104 M${cx} 164 V${BOT}`} fill="none" stroke={path.color} strokeWidth={path.width} />
            <path d={coil} fill="none" stroke={path.color} strokeWidth={path.width} />
            <rect x={cx - boxW / 2} y={104} width={boxW} height={60} rx={5} fill="none" stroke={path.color} strokeWidth={path.width} />
            <text x={cx} y={128} fontSize={pathsOn ? 13 : 12} textAnchor="middle" fill={pathsOn ? path.color : 'currentColor'}>{`${num(Z / a)}개`}</text>
            <text x={cx} y={152} fontSize="12" textAnchor="middle" fill="var(--cc)">{`${num(E)} V`}</text>
          </g>
        );
      })}
      <path d={`M${RIGHT + 4} ${TOP} H306 M${RIGHT + 4} ${BOT} H306`} fill="none" stroke="var(--muted)" strokeWidth={1} />
      <Arrow x1={300} y1={120} x2={300} y2={TOP} color={dim.color} width={dim.width} head={8} />
      <Arrow x1={300} y1={120} x2={300} y2={BOT} color={dim.color} width={dim.width} head={8} />
      <text x={307} y={114} fontSize={eOn ? 15 : 13} fill={dim.color}>E =</text>
      <text x={307} y={134} fontSize={eOn ? 15 : 13} fill={dim.color}>{`${num(E)} V`}</text>
      <text x={(LEFT + RIGHT) / 2} y={244} fontSize={pathsOn ? 14 : 12} textAnchor="middle" fill={pathsOn ? path.color : 'var(--muted)'}>{`병렬회로 a = ${a}개`}</text>
    </Figure>
  );
}
