import { Stage } from '../../../stage/Stage';
import type { View } from '../../../stage/types';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { CIRCUIT, gapped } from './circuit.math';
import type { GapCoreParams } from './gap-core.scene';

const scene = () => import('./gap-core.scene');
const VIEW: View = { az: 16, el: 12, dist: 9.6 };
const STEPS: { title: string; text: string; p: GapCoreParams }[] = [
  { title: '기자력', p: { lg: 1, show: 'mmf' }, text: '왼쪽 다리의 코일에 전류를 흘리면 **NI**만큼의 기자력이 생긴다. 앞쪽 화살촉이 전류의 방향이다.' },
  { title: '자속의 닫힌 길', p: { lg: 1, show: 'flux' }, text: '오른나사를 따라 자속은 왼쪽 다리를 **올라가** 위를 지나 공극에서 아래로 건넌 뒤 한 바퀴를 돌아온다.' },
  { title: '가장자리 퍼짐', p: { lg: 2.5, show: 'fringe' }, text: '공극에서는 자속선이 **바깥으로 부푼다.** 마주 보는 넓이가 커진 셈이라 실제 공극의 자기저항은 셈보다 조금 작다.' },
  { title: '누설자속', p: { lg: 1, show: 'leak' }, text: '일부는 철을 다 돌지 않고 공기로 건너간다(끊은 선). 공극에는 코일의 자속보다 적게 도착한다.' },
];
const num = (v: number) => (v / 1e6).toFixed(3);

/** 공극이 조금만 넓어도 자기저항의 대부분이 공극이 되고 같은 전류의 자속이 크게 준다 */
export default function GapCore() {
  const { p, change, guide } = useGuided(STEPS);
  const g = gapped(p.lg);
  // 화면의 값이 그대로 더해 맞도록 합과 철심을 먼저 반올림한다
  const [total, core] = [Number(num(g.R)), Number(num(g.Rc))];
  return (
    <FigFrame title="공극이 있는 철심">
      {(big) => (
        <>
          <Stage scene={scene} params={p} view={VIEW} big={big} aspect={0.74} label="네모 철심의 왼쪽 다리에 코일을 감고 오른쪽 다리에 공극을 낸 자기회로. 자속이 철심을 한 바퀴 돈다" />
          <div className="fig-body">
            <Slider label="공극 길이" min={0} max={3} step={0.1} value={p.lg} onChange={(lg) => change({ lg })} format={(v) => `${v.toFixed(1)} mm`} />
            <p className="fig-note">R<sub>m</sub> = 철 {core.toFixed(3)} + 공극 {(total - core).toFixed(3)} = <strong>{total.toFixed(3)}</strong> (10⁶ AT/Wb). Φ = {(g.flux * 1000).toFixed(3)} mWb, B = {g.B.toFixed(3)} T.</p>
            <Guide {...guide} />
            <p className="fig-note">N = {CIRCUIT.N}, I = {CIRCUIT.I} A, 철의 길이 {CIRCUIT.lc} m, 단면적 {CIRCUIT.S * 1e4} cm², 비투자율 {CIRCUIT.muS}이다. 공극은 실제보다 크게 그렸고 선의 수는 크기를 나타내지 않는다. 셈은 퍼짐과 누설을 뺀 값이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
