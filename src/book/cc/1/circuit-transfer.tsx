import { useState } from 'react';
import { RichText } from '../../../components/RichText';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Round, Sym, Txt, Wire } from '../../../visuals/common/symbols';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { circuitStep, lowPass, tau, type Circuit } from './transfer.math';

const num = (v: number) => String(Number(v.toFixed(3)));
const END = 2;
/** 소자의 색: 책의 다른 회로 그림과 같다 */
const COLOR = { R: 'var(--ph-a)', L: 'var(--ph-b)', C: 'var(--ph-c)' } as const;

/** 같은 직렬 회로라도 출력을 어느 소자에서 뽑는가에 따라 전달함수의 꼴과 계단 응답이 거꾸로 된다는 것을 알게 된다 */
export default function CircuitTransfer() {
  const [net, setNet] = useState<'rc' | 'rl'>('rc');
  const [at, setAt] = useState<'R' | 'X'>('X');
  const [rc, setRc] = useState(3);
  const [rl, setRl] = useState(4);
  const kind: Circuit = net === 'rc' ? (at === 'R' ? 'rcR' : 'rcC') : at === 'R' ? 'rlR' : 'rlL';
  const R = net === 'rc' ? rc * 1000 : rl;
  const T = tau(kind, R);
  const other = net === 'rc' ? 'C' : 'L';
  // 출력을 뽑는 소자를 세로로, 나머지를 위에 가로로 놓는다
  const down = at === 'R' ? 'R' : other;
  const top = at === 'R' ? other : 'R';
  const G = lowPass(kind) ? `\\dfrac{1}{1+${num(T)}s}` : `\\dfrac{${num(T)}s}{1+${num(T)}s}`;
  const s = makeScale({ x0: 34, x1: 340, y0: 20, y1: 126 }, [0, END], [0, 1.15]);
  return (
    <FigFrame title="출력을 뽑는 자리와 전달함수">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 112" role="img" aria-label={`계단 전원에 ${top}과 ${down}를 직렬로 잇고 ${down}의 양 끝에서 출력을 뽑는 회로. 전류는 위 전선을 오른쪽으로 흐를 때가 +, 전원은 위쪽, 소자는 전류가 들어가는 쪽이 +다`}>
            <Wire pts={[[52, 40], [52, 18], [110, 18]]} />
            {/* 1 V 계단 전원. 1-5~1-7과 같이 전원은 위쪽, 소자는 전류가 들어가는 쪽이 + 다 */}
            <Round x={52} y={56} r={16} mark="" label="v_i" lx={30} anchor="end" />
            <path d="M44 62H52V50H60" fill="none" stroke="currentColor" strokeWidth={1.8} />
            <Txt x={38} y={36}>+</Txt>
            <Txt x={38} y={84}>−</Txt>
            <Arrow x1={68} y1={10} x2={96} y2={10} color="var(--flow)" />
            <Txt x={104} y={13} color="var(--flow)">i</Txt>
            <Txt x={110} y={36}>+</Txt>
            <Txt x={190} y={36}>−</Txt>
            <Sym kind={top} x={110} y={18} len={80} label={top} ly={40} />
            <Wire pts={[[190, 18], [290, 18]]} />
            <Sym kind={down} x={240} y={18} rot={90} len={76} />
            <Txt x={220} y={60}>{down}</Txt>
            <Wire pts={[[290, 94], [52, 94], [52, 72]]} />
            <circle cx={292} cy={18} r={3} fill="var(--surface)" stroke="currentColor" />
            <circle cx={292} cy={94} r={3} fill="var(--surface)" stroke="currentColor" />
            <Txt x={304} y={30}>+</Txt>
            <Txt x={304} y={92}>−</Txt>
            <Txt x={320} y={60} color={COLOR[down]}>v_o</Txt>
          </svg>
          <p className="fig-note" style={{ textAlign: 'center', minHeight: '3.2em' }} aria-live="polite">
            <RichText text={`$\\tau=${num(T)}\\ \\mathrm{s},\\quad G(s)=${G}$`} />
          </p>
          <svg className="viz-svg" viewBox="0 0 360 158" role="img" aria-label="1 V 계단을 넣었을 때의 출력과 나머지 소자의 전압">
            <Axes s={s} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 0.5, 1]} yLabel="전압 (V)" xLabel="t (s)" />
            <line x1={34} y1={s.y(1)} x2={340} y2={s.y(1)} stroke="var(--text)" strokeWidth={1.8} strokeDasharray="6 4" />
            <path d={s.path((t) => 1 - circuitStep(kind, R, t), 0, END, 300)} fill="none" stroke={COLOR[top]} strokeWidth={1.8} />
            <path d={s.path((t) => circuitStep(kind, R, t), 0, END, 300)} fill="none" stroke={COLOR[down]} strokeWidth={3} />
            <line x1={s.x(T)} y1={20} x2={s.x(T)} y2={126} stroke="var(--muted)" strokeDasharray="3 3" />
            <circle cx={s.x(T)} cy={s.y(circuitStep(kind, R, T))} r={4.5} fill={COLOR[down]} stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <p className="legend-row">
            <span><i className="dash" style={{ background: 'var(--text)' }} />입력 1 V</span>
            <span><i style={{ background: COLOR[down] }} />{`출력(${down})`}</span>
            <span><i style={{ background: COLOR[top], height: 3 }} />{`나머지(${top})`}</span>
          </p>
          <Seg label="회로" options={[{ value: 'rc', label: 'RC 직렬' }, { value: 'rl', label: 'RL 직렬' }]} value={net} onChange={setNet} />
          <Seg label="출력" options={[{ value: 'R', label: 'R에서' }, { value: 'X', label: `${other}에서` }]} value={at} onChange={setAt} />
          {net === 'rc'
            ? <Slider label="저항 R" min={1} max={5} step={0.5} value={rc} onChange={setRc} format={(v) => `${v} kΩ`} />
            : <Slider label="저항 R" min={2} max={10} step={1} value={rl} onChange={setRl} format={(v) => `${v} Ω`} />}
          <p className="fig-note">{`${net === 'rc' ? 'C = 100 μF' : 'L = 1 H'}. 점은 t = τ의 출력이고, 두 전압의 합은 늘 입력이다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}
