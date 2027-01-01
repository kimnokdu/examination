import { useState } from 'react';
import { HBar } from '../../../visuals/common/HBar';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { HIGH, lows, share, windings, type P, type Three } from './special.math';

const SIDE = 176;
const at = ([x, y]: P): P => [160 + SIDE * x, 124 - SIDE * y];
const line = (...ps: P[]) => `M${ps.map((p) => at(p).map((v) => v.toFixed(1)).join(' ')).join('L')}`;
const NOTE: Record<Three, string> = {
  Y: '권선 셋을 중성점에 모으고 저마다 탭을 낸다.',
  D: '권선 셋을 높은 쪽 선 사이에 걸고 탭에서 낮은 쪽을 꺼낸다. 낮은 쪽 삼각형이 돌아가 위상이 어긋난다. 전압비가 작을수록 많이 돌아간다.',
  V: '권선 둘만 쓴다. C는 높은 쪽과 낮은 쪽이 함께 쓰는 단자다.',
};

/** 같은 전압비라도 3상 단권변압기의 자기용량은 Y, V, Δ 차례로 커진다 */
export default function AutoThree() {
  const [kind, setKind] = useState<Three>('Y');
  const [pct, setPct] = useState(80);
  const r = pct / 100;
  const ws = windings(kind, r);
  const low = lows(kind, r);
  const k = 100 * share(kind, r);
  // 낮은 쪽 이름: 권선에서 옆으로 비켜 놓는다
  const side: Record<Three, P[]> = { Y: [[15, 4], [2, -10], [-2, -10]], D: [[14, -2], [4, 18], [-16, 6]], V: [[-15, 0], [2, 18], [0, 0]] };
  return (
    <FigFrame title="3상 단권변압기의 자기용량">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 250" role="img" aria-label="결선에 따른 권선의 전압 벡터와, 부하용량에 견준 자기용량의 막대">
            <path d={`${line(...HIGH)}Z`} fill="none" stroke="var(--line)" strokeWidth={1.4} />
            {ws.map(([h, t, e], i) => (
              <g key={i} fill="none" strokeWidth={6} strokeLinecap="butt">
                <path d={line(t, e)} stroke="var(--m-copper)" />
                <path d={line(h, t)} stroke="var(--accent)" />
              </g>
            ))}
            <path d={`${line(...low)}Z`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeDasharray="5 4" />
            {HIGH.map((p, i) => { const [x, y] = at(p); return <Txt key={i} x={x + [0, 14, -14][i]} y={y + [-8, 8, 8][i]} size={14}>{'ABC'[i]}</Txt>; })}
            {low.map((p, i) => { const [x, y] = at(p); const s = side[kind][i]; return kind === 'V' && i === 2 ? null : <g key={i}><circle cx={x} cy={y} r={3.5} fill="currentColor" /><Txt x={x + s[0]} y={y + s[1]} size={13}>{'abc'[i]}</Txt></g>; })}
            <HBar x={74} y={196} name="자기용량" value={`${k.toFixed(1)}%`} width={k * 2.1} color="var(--accent)" />
            <HBar x={74} y={222} name="부하용량" value="100%" width={210} color="var(--muted)" />
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--accent)' }} />직렬 부분</span>
              <span><i style={{ background: 'var(--m-copper)' }} />나머지 부분</span>
              <span><i className="dash" style={{ background: 'var(--text)' }} />낮은 쪽 선간전압</span>
            </p>
            <Seg label="결선" options={[{ value: 'Y', label: 'Y결선' }, { value: 'V', label: 'V결선' }, { value: 'D', label: 'Δ결선' }]} value={kind} onChange={setKind} />
            <Slider label="낮은 쪽 ÷ 높은 쪽" min={50} max={90} step={5} value={pct} onChange={setPct} format={(v) => `${v}%`} />
            <p className="fig-note">{NOTE[kind]} 변의 길이가 전압의 크기다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
