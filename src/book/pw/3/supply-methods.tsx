import { useState } from 'react';
import { HBar } from '../../../visuals/common/HBar';
import { Seg } from '../../../visuals/common/Seg';
import { Round, Txt, Wire } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { METHODS, NAME, perWire, sameLoss, WIRES, type Basis, type Method } from './supply.math';

const OPTIONS = METHODS.map((m) => ({ value: m, label: { 12: '단2', 13: '단3', 33: '3상3', 34: '3상4' }[m] }));
const BASES = [{ value: 'load', label: '부하 전압 같게' }, { value: 'line', label: '최대 선간전압 같게' }] as const;
const KINDS = [{ value: 'weight', label: '전선 무게' }, { value: 'wire', label: '1선당 전력' }] as const;
const YS: Record<Method, readonly number[]> = { 12: [20, 60], 13: [20, 40, 60], 33: [20, 40, 60], 34: [14, 32, 50, 68] };
const TAGS: Record<Method, readonly string[]> = { 12: ['선', '선'], 13: ['a', 'n', 'b'], 33: ['a', 'b', 'c'], 34: ['a', 'b', 'c', 'n'] };
/** 전압 V 를 재는 두 선 */
const MARK: Record<Method, Record<Basis, readonly [number, number]>> = {
  12: { load: [0, 1], line: [0, 1] }, 13: { load: [0, 1], line: [0, 2] }, 33: { load: [0, 1], line: [0, 1] }, 34: { load: [0, 3], line: [0, 1] },
};
const PHASE: Record<string, string> = { a: 'var(--ph-a)', b: 'var(--ph-b)', c: 'var(--ph-c)' };

/** 같게 두는 전압과 견주는 양을 정해야 방식의 순서가 정해진다 */
export default function SupplyMethods() {
  const [method, setMethod] = useState<Method>('13');
  const [basis, setBasis] = useState<Basis>('load');
  const [kind, setKind] = useState<'weight' | 'wire'>('weight');
  const value = (m: Method) => (kind === 'weight' ? sameLoss(m, basis).weight : perWire(m, basis));
  const top = Math.max(...METHODS.map(value));
  const ys = YS[method];
  const [p, q] = MARK[method][basis];
  // 단면적에 비례하는 원(전선 무게를 견줄 때). 1선당 전력은 같은 전선을 쓴다
  const radius = 8 * Math.sqrt(kind === 'weight' ? sameLoss(method, basis).area : 1);
  const same = basis === 'load' ? '부하 전압' : '최대 선간전압';
  const say = kind === 'weight'
    ? `${same}·전력·거리·손실·역률이 같다. 전선 한 가닥의 단면적 ${sameLoss(method, basis).area.toFixed(2)}배, ${WIRES[method]}가닥.`
    : `${same}·전선 전류·역률이 같다. 전력을 ${WIRES[method]}가닥으로 나눈 값.`;
  return (
    <FigFrame title="전기방식 비교">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 84" role="img" aria-label="고른 전기방식의 전선과 그 단면">
            {ys.map((y, i) => {
              // 단상의 선은 3상의 상이 아니다
              const color = (method === '33' || method === '34' ? PHASE[TAGS[method][i]] : undefined) ?? 'var(--text)';
              return (
                <g key={y}>
                  <Wire pts={[[40, y], [230, y]]} color={color} width={1.8} />
                  {method !== '12' && <Txt x={28} y={y + 4} color={color}>{TAGS[method][i]}</Txt>}
                  <circle cx={318} cy={y} r={radius} fill={color} stroke="none" />
                </g>
              );
            })}
            <path d={`M62 ${ys[p]}V${ys[q]}`} stroke="var(--text)" strokeWidth={1.4} fill="none" />
            {[ys[p], ys[q]].map((y) => <circle key={y} cx={62} cy={y} r={3} fill="currentColor" />)}
            <Txt x={72} y={(ys[p] + ys[p + 1]) / 2 + 4}>V</Txt>
            <Round x={246} y={40} r={14} mark="Z" label="부하" lx={246} ly={70} anchor="middle" />
            <Txt x={352} y={80} anchor="end" color="var(--muted)">단면</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 112" role="img" aria-label="네 전기방식의 값을 막대로 견준다">
            {METHODS.map((m, i) => (
              <HBar key={m} x={82} y={8 + i * 26} name={NAME[m]} width={(200 * value(m)) / top} color={m === method ? 'var(--text)' : 'var(--muted)'}
                value={`${(value(m) * 100).toFixed(1)} %`} />
            ))}
          </svg>
          <div className="fig-body">
            <Seg label="전기방식" options={OPTIONS} value={method} onChange={setMethod} />
            <Seg label="견주는 양" options={[...KINDS]} value={kind} onChange={setKind} />
            <p className="fig-note">{say} 단상 2선을 100 %로 놓았다. 중성선은 전압선과 같은 굵기이고 부하는 평형이다.</p>
            <details className="fig-more">
              <summary>같게 두는 전압 바꿔 보기</summary>
              <Seg label="같게 두는 전압" options={BASES} value={basis} onChange={setBasis} />
            </details>
          </div>
        </>
      )}
    </FigFrame>
  );
}
