import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { Round, Sym, Txt, Wire, Nodes } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { capacitorSwing, capacitorZoom, pulseResponse } from './transient.math';

const top = makeScale({ x0: 34, x1: 346, y0: 16, y1: 52 }, [0, 4], [0, 1]);
const BOX = { x0: 34, x1: 346, y0: 22, y1: 112 };
const resistorScale = makeScale(BOX, [0, 4], [-1.1, 1.1]);
/** 콘덴서 전압은 평균 0.5 를 가운데에 두고 저항 출력 눈금의 m 배로 늘린다 */
const capacitorScale = (m: number) => makeScale(BOX, [0, 4], [0.5 - 1.1 / m, 0.5 + 1.1 / m]);
const tick = (v: number) => String(Number(v.toFixed(2)));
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
    : (k <= 0.2 ? '입력의 모양이 모서리만 둥글게 나온다.' : k >= 5 ? '평균 0.5 둘레에서, 입력에서 평균을 뺀 나머지를 쌓아 거의 곧게 오르내린다. 적분회로다.' : '휘어지며 오르내린다.');
  const zoom = onR ? 1 : capacitorZoom(k);
  const bottom = onR ? resistorScale : capacitorScale(zoom);
  const yTicks = onR ? [-1, 0, 1] : zoom === 1 ? [0, 0.5, 1] : [0.5 - 1 / zoom, 0.5, 0.5 + 1 / zoom];
  const color = onR ? 'var(--ph-b)' : 'var(--ph-a)';
  return (
    <FigFrame title="네모파를 넣은 RC 회로">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 70" role="img" aria-label={`입력 전압 뒤에 콘덴서와 저항 직렬. 출력은 ${onR ? '저항' : '콘덴서'}에서 뽑는다`}>
            <Round x={60} y={36} r={12} mark="" label="v_i" lx={42} anchor="end" />
            {/* 네모 펄스 전원. 1-17 의 계단 전원처럼 모양을 원 안에 그리고 위쪽이 + 다 */}
            <path d="M53 40H57V32H63V40H67" fill="none" stroke="currentColor" strokeWidth={1.6} />
            <Txt x={48} y={20}>+</Txt>
            <Txt x={48} y={60}>−</Txt>
            <Wire pts={[[60, 24], [60, 14], [120, 14]]} />
            <Sym kind={onR ? 'C' : 'R'} x={120} y={14} len={70} label={onR ? 'C' : 'R'} ly={39} />
            <Wire pts={[[190, 14], [290, 14]]} />
            <Sym kind={onR ? 'R' : 'C'} x={240} y={14} rot={90} len={46} label={onR ? 'R' : 'C'} lx={217} ly={41} />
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
            <Axes s={bottom} xTicks={[0, 1, 2, 3, 4]} yTicks={yTicks} fmtY={tick} xLabel="t ÷ T_w" yLabel={zoom === 1 ? '출력 (입력 높이 = 1)' : `출력 (세로를 저항 출력의 ${zoom}배로 늘림)`} />
            <path d={join(pieces(bottom, out))} fill="none" stroke={color} strokeWidth={2.4} />
          </svg>
          <div className="fig-body">
            <Seg label="출력" options={[{ value: true, label: '저항에서 뽑기' }, { value: false, label: '콘덴서에서 뽑기' }]} value={onR} onChange={setOnR} />
            <Slider label="τ ÷ T_w" min={-1.3} max={1} step={0.1} value={log} onChange={(v) => setLog(Math.round(v * 10) / 10)} format={() => times} />
            <p className="fig-note">
              <strong>{htmlSub(`${kind}: τ = ${times} T_w`)}</strong><br />
              {what} {htmlSub('T_w')}는 펄스 하나의 폭이고, 같은 길이만큼 쉰다. 오래 되풀이한 뒤의 파형이다.{onR ? '' : ` 흔들리는 폭은 입력 높이의 ${capacitorSwing(k).toFixed(2)}배다.${zoom > 1 ? ' τ에 따라 세로 눈금이 바뀌니 크기는 눈금으로 읽는다.' : ''}`}
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
