import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { Waves } from '../../../motion/Waves';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { A, B, CC, O, polar, type C } from './phase-convert.math';

const STEPS = [
  { title: '주좌 변압기', text: '단상 변압기 한 대(주좌)의 1차를 선 B와 C 사이에 건다. 2차에는 이 선간전압을 권수비로 나눈 $v_M$ 이 나온다.', p: { at: 1 } },
  { title: '가운데 점 O', text: '주좌 1차 권선의 **꼭 가운데**(50% 자리)에 단자 O를 낸다. O의 전위는 B와 C의 가운데다.', p: { at: 2 } },
  { title: 'T좌 변압기', text: '또 한 대(T좌)를 선 A와 O 사이에 건다. 그림처럼 길이가 선간전압의 $\\dfrac{\\sqrt3}{2}$, 곧 86.6%라서 1차 권선도 86.6% 탭에 잇는다.', p: { at: 3 } },
  { title: '90° 어긋난 2상', text: '두 1차 전압이 직각이라 2차의 $v_M$, $v_T$ 도 90° 어긋난다. 탭 덕분에 크기는 같다. 이것이 평형 2상이다.', p: { at: 4 } },
];

const S = 150;
const at = (z: C): C => [100 + S * z[0], 122 - S * z[1]];
const MAIN = 'var(--accent)';
const TEE = 'var(--ph-a)';

function Picture({ clock, step }: { clock: Clock; step: number }) {
  useTime(clock);
  const deg = clock.phase * 360;
  const [a, b, c, o] = [A, B, CC, O].map(at);
  const full = at([0, O[1] + 1]);
  const dot = (p: C) => <circle cx={p[0]} cy={p[1]} r={3.5} fill="currentColor" />;
  const phasor = (d: number, color: string, name: string) => {
    const [x, y] = polar(52, d);
    const [lx, ly] = polar(66, d);
    return (
      <g>
        <Arrow x1={282} y1={105} x2={282 + x} y2={105 - y} color={color} width={2.6} head={10} />
        <text x={282 + lx} y={109 - ly} fontSize="13" textAnchor="middle" fill={color}>{svgSub(name)}</text>
      </g>
    );
  };
  return (
    <svg className="viz-svg" viewBox="0 0 360 195" role="img" aria-label="T자 모양으로 이은 두 변압기의 1차 권선과 2차 전압의 화살표">
      <path d={`M${c[0]} ${c[1]}H${b[0]}`} stroke={MAIN} strokeWidth={5} fill="none" />
      {step >= 3 && <path d={`M${a[0]} ${a[1]}L${full[0]} ${full[1]}`} stroke="var(--muted)" strokeWidth={2} strokeDasharray="3 3" fill="none" />}
      {step >= 3 && <path d={`M${o[0]} ${o[1]}L${a[0]} ${a[1]}`} stroke={TEE} strokeWidth={5} fill="none" />}
      {dot(b)}{dot(c)}
      {step >= 2 && dot(o)}
      {dot(a)}
      <text x={b[0] + 8} y={b[1] + 4} fontSize="13">B</text>
      <text x={c[0] - 8} y={c[1] + 4} fontSize="13" textAnchor="end">C</text>
      <text x={a[0] - 10} y={a[1] + 4} fontSize="13" textAnchor="end">A</text>
      {step >= 2 && <text x={o[0]} y={o[1] + 18} fontSize="13" textAnchor="middle">O</text>}
      <text x={(o[0] + b[0]) / 2} y={o[1] + 18} fontSize="12" textAnchor="middle" fill={MAIN}>주좌</text>
      {step >= 3 && <>
        <text x={a[0] + 10} y={a[1] + 4} fontSize="12" fill={TEE}>86.6% 탭</text>
        <text x={full[0] + 10} y={full[1] + 6} fontSize="12" fill="var(--muted)">100%</text>
        <text x={o[0] + 10} y={(a[1] + o[1]) / 2 + 12} fontSize="12" fill={TEE}>T좌</text>
      </>}
      <text x={282} y={188} fontSize="12" textAnchor="middle">2차 전압</text>
      <circle cx={282} cy={105} r={52} fill="none" stroke="var(--line)" />
      {phasor(deg, MAIN, 'v_M')}
      {step >= 3 && phasor(deg + 90, TEE, 'v_T')}
    </svg>
  );
}

const sinWave = (wt: number) => Math.sin(wt);
const cosWave = (wt: number) => Math.cos(wt);

/** 두 대를 T자로 이으면 3상에서 크기가 같고 90° 어긋난 두 전압이 나오는 까닭 */
export default function ScottTee() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const { p, guide } = useGuided(STEPS);
  return (
    <FigFrame title="스콧 결선" host={host}>
      {() => (
        <>
          <Picture clock={clock} step={p.at} />
          <div className="fig-body">
            <Waves clock={clock} height={96} label="2차 두 전압의 파형" waves={[
              { label: 'M상', color: MAIN, f: sinWave },
              { label: 'T상', color: TEE, f: cosWave, off: p.at < 3 },
            ]} />
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상" />
            <Guide {...guide} />
          </div>
        </>
      )}
    </FigFrame>
  );
}
