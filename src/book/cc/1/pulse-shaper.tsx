import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { Round, Sym, Txt, Wire, Nodes } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { pulseResponse } from './transient.math';

const top = makeScale({ x0: 34, x1: 346, y0: 16, y1: 52 }, [0, 4], [0, 1]);
const bottom = makeScale({ x0: 34, x1: 346, y0: 22, y1: 112 }, [0, 4], [-1.1, 1.1]);
/** 뛰는 자리를 곧게 세우려고 반 주기를 바로 앞뒤까지만 따로 그린다 */
const pieces = (s: typeof top, f: (t: number) => number) => [0, 1, 2, 3].map((n) => s.path(f, n + 1e-9, n + 1 - 1e-9, 80));
const join = (parts: string[]) => parts.map((d, n) => (n ? d.replace(/^M/, 'L') : d)).join(' ');

/** 시정수가 펄스 폭보다 아주 짧으면 저항 전압이 뾰족한 펄스(미분), 아주 길면 콘덴서 전압이 곧은 오르내림(적분)이 된다 */
export default function PulseShaper() {
  const [onR, setOnR] = useState(true);
  const [log, setLog] = useState(-1);
  const k = 10 ** log;
  const times = k < 1 ? k.toFixed(2) : k.toFixed(1);
  const out = (t: number) => (onR ? pulseResponse(k, t).vR : pulseResponse(k, t).vC);
  const kind = k <= 0.2 ? '시정수가 짧다' : k >= 5 ? '시정수가 길다' : '어느 쪽도 아니다';
  const what = onR
    ? (k <= 0.2 ? '입력이 뛸 때만 뾰족하게 솟는다. 미분회로다.' : k >= 5 ? '평균(직류분)만 빠지고 입력의 모양이 거의 그대로 나온다.' : '뛴 자리에서 솟았다가 다 줄지 못한다.')
    : (k <= 0.2 ? '입력의 모양이 모서리만 둥글게 나온다.' : k >= 5 ? '입력을 쌓아 거의 곧게 오르내린다. 적분회로다. 대신 흔들리는 폭이 작다.' : '휘어지며 오르내린다.');
  const color = onR ? 'var(--ph-b)' : 'var(--ph-a)';
  return (
    <FigFrame title="네모파를 넣은 RC 회로">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 70" role="img" aria-label={`입력 전압 뒤에 콘덴서와 저항 직렬. 출력은 ${onR ? '저항' : '콘덴서'}에서 뽑는다`}>
            <Round x={60} y={36} r={12} mark="~" label="v_i" lx={42} anchor="end" />
            <Wire pts={[[60, 24], [60, 14], [120, 14]]} />
            <Sym kind={onR ? 'C' : 'R'} x={120} y={14} len={70} label={onR ? 'C' : 'R'} ly={34} />
            <Wire pts={[[190, 14], [290, 14]]} />
            <Sym kind={onR ? 'R' : 'C'} x={240} y={14} rot={90} len={46} label={onR ? 'R' : 'C'} lx={222} ly={41} />
            <Wire pts={[[240, 60], [60, 60], [60, 48]]} />
            <Wire pts={[[240, 60], [290, 60]]} />
            <Nodes at={[[240, 14], [240, 60]]} />
            <Txt x={302} y={18}>+</Txt>
            <Txt x={302} y={64}>−</Txt>
            <Txt x={326} y={41} color={color}>{onR ? 'v_R' : 'v_C'}</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 60" role="img" aria-label="입력 네모파">
            <text x={34} y={11} fontSize="12" fill="var(--muted)">입력</text>
            <line x1={top.box.x0} y1={top.y(0)} x2={top.box.x1} y2={top.y(0)} stroke="var(--line)" />
            <path d={join(pieces(top, (t) => pulseResponse(k, t).vi))} fill="none" stroke="var(--text)" strokeWidth={2} />
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 146" role="img" aria-label="출력 전압의 파형">
            <Axes s={bottom} xTicks={[0, 1, 2, 3, 4]} yTicks={[-1, 0, 1]} xLabel="t ÷ T_w" yLabel="출력 (입력 높이 = 1)" />
            <path d={join(pieces(bottom, out))} fill="none" stroke={color} strokeWidth={2.4} />
          </svg>
          <div className="fig-body">
            <Seg label="출력" options={[{ value: true, label: '저항에서 뽑기' }, { value: false, label: '콘덴서에서 뽑기' }]} value={onR} onChange={setOnR} />
            <Slider label="τ ÷ T_w" min={-1.3} max={1} step={0.1} value={log} onChange={(v) => setLog(Math.round(v * 10) / 10)} format={() => times} />
            <p className="fig-note">
              <strong>{htmlSub(`${kind}: τ = ${times} T_w`)}</strong><br />
              {what} {htmlSub('T_w')}는 펄스 하나의 폭이고, 같은 길이만큼 쉰다. 오래 되풀이한 뒤의 파형이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
