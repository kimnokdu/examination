import { useMemo, useRef, useState } from 'react';
import { Vectors, type Vec } from '../../../motion/Vectors';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { Nodes, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { lineRatio, type Seq } from './three-phase.math';

/** 상전압의 화살표 길이 */
const U = 56;
const SEQS: readonly { value: Seq; label: string }[] = [{ value: 'abc', label: '상순 a-b-c' }, { value: 'acb', label: '상순 a-c-b' }];
const COLORS = ['var(--ph-a)', 'var(--ph-b)', 'var(--ph-c)'];

function Picture({ clock, seq }: { clock: Clock; seq: Seq }) {
  useTime(clock);
  const turn = clock.phase * 360;
  const s = seq === 'abc' ? -1 : 1;
  const deg = [turn, turn + s * 120, turn - s * 120];
  const { size, lead } = lineRatio(3, seq);
  const list: Vec[] = ['V_a', 'V_b', 'V_c'].map((label, k) => ({ label, color: COLORS[k], len: U, deg: deg[k] }));
  list.push({ label: 'V_{ab}', color: 'var(--text)', len: U * size, deg: turn + lead, dash: true });
  return (
    <svg className="viz-svg" viewBox="0 0 360 227" role="img" aria-label="120도씩 벌어진 상전압 세 화살표와 선간전압 V_ab 화살표가 함께 돈다">
      <circle cx={180} cy={113} r={U} fill="none" stroke="var(--line)" />
      <circle cx={180} cy={113} r={U * size} fill="none" stroke="var(--line)" strokeDasharray="3 4" />
      <Vectors cx={180} cy={113} list={list} />
    </svg>
  );
}

/** 선간전압은 상전압보다 √3배 길고, 상순 abc 면 30도 앞선 채 함께 돈다 */
export default function YVoltages() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(12, host);
  const [seq, setSeq] = useState<Seq>('abc');
  const circuit = useMemo(() => (
    <svg className="viz-svg" viewBox="0 0 360 118" role="img" aria-label="세 상의 임피던스가 중성점 n에 모인 Y결선. 상전압 V_a는 a가 +, n이 −이고 선간전압 V_ab는 a가 +, b가 −다">
      <Wire pts={[[60, 30], [180, 30]]} />
      <Sym kind="Z" x={180} y={30} len={70} color={COLORS[0]} />
      <Wire pts={[[250, 30], [300, 30], [300, 66]]} />
      <Wire pts={[[60, 66], [180, 66]]} />
      <Sym kind="Z" x={180} y={66} len={70} color={COLORS[1]} />
      <Wire pts={[[250, 66], [300, 66], [300, 102]]} />
      <Wire pts={[[60, 102], [180, 102]]} />
      <Sym kind="Z" x={180} y={102} len={70} color={COLORS[2]} />
      <Wire pts={[[250, 102], [300, 102]]} />
      <Nodes at={[[300, 66]]} />
      <Txt x={50} y={34}>a</Txt><Txt x={50} y={70}>b</Txt><Txt x={50} y={106}>c</Txt>
      <Txt x={312} y={70}>n</Txt>
      <Txt x={90} y={26}>+</Txt>
      <Txt x={90} y={80}>−</Txt>
      <Txt x={90} y={53}>{'V_{ab}'}</Txt>
      <Txt x={160} y={26} color={COLORS[0]}>+</Txt>
      <Txt x={215} y={16} color={COLORS[0]}>V_a</Txt>
      <Txt x={285} y={26} color={COLORS[0]}>−</Txt>
    </svg>
  ), []);
  return (
    <FigFrame title="Y결선의 상전압과 선간전압" host={host}>
      {() => (
        <>
          {circuit}
          <Picture clock={clock} seq={seq} />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="ωt" />
            <Seg label="상순" options={SEQS} value={seq} onChange={setSeq} />
            <p className="fig-note">점선 화살표 V<sub>ab</sub> = V<sub>a</sub> − V<sub>b</sub>는 상전압의 √3배이고, V<sub>a</sub>보다 <strong>{seq === 'abc' ? '30° 앞선다' : '30° 뒤진다'}</strong>.<br />화살표는 실효값의 페이저이며 아주 느리게 돌린다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
