import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { HBar } from '../../../visuals/common/HBar';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { EMF, PHASES, RATED, add, earth, size, toEarth, type C, type Fault } from './instrument.math';

const COLORS = { a: 'var(--ph-a)', b: 'var(--ph-b)', c: 'var(--ph-c)' };
const OPTIONS: readonly { value: Fault; label: string }[] = [{ value: 'none', label: '정상' }, { value: 'a', label: 'a상 지락' }, { value: 'b', label: 'b상 지락' }, { value: 'c', label: 'c상 지락' }];

/** 비접지 계통에서 한 상이 땅에 닿으면 땅의 자리가 그 상으로 옮겨 가, 나머지 두 상과 열린 Δ의 전압이 오른다 */
export default function Gpt() {
  const [fault, setFault] = useState<Fault>('none');
  const V = toEarth(fault);
  const sum = add(...V);
  const on = ([x, y]: C): C => [88 + 62 * x, 98 - 62 * y];
  const g = on(earth(fault));
  // 세 전압을 이어 그린 것. 그림 가운데에 오게 옮긴다
  const chain = V.reduce<C[]>((p, z) => [...p, add(p[p.length - 1], z)], [[0, 0]]);
  const span = (k: 0 | 1) => { const v = chain.map((p) => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; };
  const at = ([x, y]: C): C => [270 + 40 * (x - span(0)), 92 - 40 * (y - span(1))];
  const pts = chain.map(at);
  const volts = V.map((v) => size(v) * RATED);
  const show = (v: number) => (v < 0.01 ? '0 V' : `${v.toFixed(1)} V`);
  const open = size(sum) * RATED;
  return (
    <FigFrame title="접지형 계기용변압기 GPT">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 280" role="img" aria-label="세 상의 대지전압 벡터와 열린 델타에 나오는 전압, 2차 전압의 막대">
            <path d={`M${PHASES.map((p) => on(EMF[p]).join(' ')).join('L')}Z`} fill="none" stroke="var(--line)" strokeWidth={1.4} />
            {PHASES.map((p, k) => {
              const [x, y] = on(EMF[p]);
              return (
                <g key={p}>
                  {size(V[k]) > 0.01 && <Arrow x1={g[0]} y1={g[1]} x2={x} y2={y} color={COLORS[p]} width={2.8} />}
                  <text x={x + (p === 'a' ? 0 : p === 'b' ? 12 : -12)} y={y + (p === 'a' ? -12 : 14)} fontSize="13" textAnchor="middle" fill={COLORS[p]}>{p}</text>
                </g>
              );
            })}
            <circle cx={g[0]} cy={g[1]} r={5} fill="var(--text)" />
            <text x={g[0] + { none: 0, a: 12, b: 14, c: -14 }[fault]} y={g[1] + { none: 22, a: 5, b: -6, c: -6 }[fault]} fontSize="12" textAnchor={({ none: 'middle', a: 'start', b: 'start', c: 'end' } as const)[fault]}>땅</text>
            <Txt x={88} y={176}>상마다의 대지전압</Txt>
            {PHASES.map((p, k) => size(V[k]) > 0.01 && <Arrow key={p} x1={pts[k][0]} y1={pts[k][1]} x2={pts[k + 1][0]} y2={pts[k + 1][1]} color={COLORS[p]} width={2.6} />)}
            {open > 0.01 && <Arrow x1={pts[0][0]} y1={pts[0][1]} x2={pts[3][0]} y2={pts[3][1]} color="var(--accent)" width={3.6} head={12} />}
            <Txt x={270} y={176}>셋을 이은 합(열린 Δ)</Txt>
            {PHASES.map((p, k) => <HBar key={p} x={74} y={190 + 22 * k} h={15} name={`${p}상 2차`} value={show(volts[k])} width={volts[k] * 1.15} color={COLORS[p]} />)}
            <HBar x={74} y={256} h={15} name="열린 Δ" value={show(open)} width={open * 1.15} color="var(--accent)" />
          </svg>
          <div className="fig-body">
            <Seg label="선로의 상태" options={OPTIONS} value={fault} onChange={setFault} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>{fault === 'none' ? '땅의 전위가 중성점과 같다. 세 대지전압이 평형이라 이으면 제자리로 돌아오고, 열린 Δ에는 전압이 없다.'
              : `땅의 전위가 ${fault}상과 같아졌다. ${fault}상의 램프는 꺼지고 나머지 둘은 √3배로 밝아진다. 열린 Δ에는 정격의 3배가 나온다.`}</p>
            <p className="fig-note">비접지 계통에서 지락점의 저항이 0일 때다. 2차와 3차 권선의 정격은 모두 110/√3 V다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
