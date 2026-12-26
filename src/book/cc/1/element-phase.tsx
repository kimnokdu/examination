import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { angleDeg, complex, divC, magnitude } from './complex.math';
import { PhasorWheel } from './parts/phasor-wheel';
import { capacitorZ, inductorZ, resistorZ } from './impedance.math';

type Kind = 'R' | 'L' | 'C';
const V = 100;
const OHM = 20;
/** 기준 주파수에서 세 소자의 저항과 리액턴스가 모두 20 Ω 이 되게 정한 값 */
const impedanceOf = (kind: Kind, k: number) => (kind === 'R' ? resistorZ(OHM) : kind === 'L' ? inductorZ(k, OHM) : capacitorZ(k, 1 / OHM));
const TEXT: Record<Kind, string> = {
  R: '저항: 전압과 전류가 동상이다. 주파수를 바꾸어도 전류는 그대로다.',
  L: '코일: 전류가 전압보다 90° 뒤진다. 주파수가 높을수록 전류가 작다.',
  C: '콘덴서: 전류가 전압보다 90° 앞선다. 주파수가 높을수록 전류가 크다.',
};

/** 소자 하나마다 전류의 위상이 다르고, 코일과 콘덴서는 주파수에 따라 전류의 크기가 거꾸로 바뀐다 */
export default function ElementPhase() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  useTime(clock);
  const [kind, setKind] = useState<Kind>('L');
  const [k, setK] = useState(1);
  const z = impedanceOf(kind, k);
  const i = divC(complex(V), z);
  const amps = magnitude(i);
  return (
    <FigFrame title="R, L, C 에 흐르는 전류" host={host}>
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 76" role="img" aria-label="교류 전원에 소자 하나를 이은 회로. 전류는 위 전선을 오른쪽으로 흐를 때가 +이고, 전원은 위쪽, 소자는 전류가 들어가는 왼쪽 단자가 +다">
            <Wire pts={[[60, 22], [60, 16], [150, 16]]} />
            <Round x={60} y={36} mark="~" label="v" lx={38} anchor="end" />
            <Sym kind={kind} x={150} y={16} len={80} label={kind} ly={38} />
            <Wire pts={[[230, 16], [290, 16], [290, 66], [60, 66], [60, 50]]} />
            <Txt x={38} y={20}>+</Txt>
            <Txt x={38} y={62}>−</Txt>
            <Txt x={148} y={34}>+</Txt>
            <Txt x={232} y={34}>−</Txt>
            <Arrow x1={92} y1={9} x2={124} y2={9} color="var(--flow)" />
            <Txt x={134} y={13} color="var(--flow)">i</Txt>
          </svg>
          <p className="legend-row" style={{ padding: '0 14px' }}>
            <span><i style={{ background: 'var(--text)' }} />전압 V<output>100 V</output></span>
            <span><i style={{ background: 'var(--flow)' }} />전류 I<output>{amps.toFixed(1)} A</output></span>
          </p>
          <PhasorWheel turn={clock.phase} label="전압과 전류의 도는 화살표와 파형" spokes={[{ name: 'v', color: 'var(--text)', amp: 64, phase: 0 }, { name: 'i', color: 'var(--flow)', amp: 6 * amps, phase: angleDeg(i) }]} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="ωt" />
            <Seg label="소자" options={[{ value: 'R', label: '저항 R' }, { value: 'L', label: '코일 L' }, { value: 'C', label: '콘덴서 C' }]} value={kind} onChange={setKind} />
            <Slider label="주파수(배)" min={0.5} max={2} step={0.25} value={k} onChange={setK} format={(x) => `${x}배`} />
            <p className="fig-note">{TEXT[kind]} 긴 화살표가 전압, 짧은 것이 전류이고 길이는 최댓값이다. V와 I는 실효값이다. 전압과 전류는 눈금이 다르고, 기준 주파수에서 셋 다 20 Ω이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
