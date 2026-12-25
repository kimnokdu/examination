import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock } from '../../../motion/useClock';
import { Waves, type Wave } from '../../../motion/Waves';
import { Arrow } from '../../../visuals/common/Arrow';
import { minus } from '../../../visuals/common/geom';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { circulating, emfs, power, size, waves, type C, type Mismatch } from './sync-parallel.math';

/** 기전력 1 의 화살표 길이. 전류는 두 배로 그린다 */
const [OY, ZOOM] = [84, 2];
/** 고조파 전류는 작아서 파형에서만 더 크게 그린다 */
const SHAPE_ZOOM = 10;
const KINDS: readonly { value: Mismatch; label: string }[] = [{ value: 'size', label: '크기' }, { value: 'phase', label: '위상' }, { value: 'shape', label: '파형' }];
const RANGE: Record<Mismatch, { min: number; max: number; step: number; start: number; label: string }> = {
  size: { min: -0.2, max: 0.2, step: 0.05, start: 0.2, /* 크기 막대는 % 로 따로 적는다 */ label: '2호기의 크기' },
  phase: { min: -60, max: 60, step: 10, start: 30, label: '위상차 δ_s' },
  shape: { min: 0, max: 0.2, step: 0.05, start: 0.2, label: '5고조파' },
};
const pct = (v: number) => Math.round(Math.abs(v) * 100);
/** 전류는 차전압의 절반이나 10분의 1이라 소수 한 자리까지 적는다 */
const pct1 = (v: number) => +(Math.abs(v) * 100).toFixed(1);

function Phasor({ kind, amount }: { kind: Mismatch; amount: number }) {
  const [a, b] = emfs(kind, amount);
  const i = circulating(a, b);
  // 위상차가 있으면 전류가 왼쪽으로도 가므로 원점을 가운데에 둔다
  const [OX, U, side] = kind === 'phase' ? [180, 135, 14] : [40, 240, 250];
  // 겹치는 두 기전력은 위아래로 4 씩 벌려 그린다
  const gap = kind === 'phase' ? 0 : 4;
  const at = ([x, y]: C, k = 1, dy = 0): [number, number] => [OX + x * U * k, OY - y * U * k + dy];
  const e1 = at(a, 1, -gap);
  const e2 = at(b, 1, gap);
  const tip = at(i, ZOOM);
  const diff = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const lead = power(a, i);
  const lines = kind === 'shape'
    ? amount === 0 ? ['두 파형이 같다', '차전압이 없어 순환전류가 없다'] : [`차전압: 5고조파 ${pct(amount)}%`, `5배 빠른 순환전류 ${pct1(amount / 10)}%가 돈다`]
    : amount === 0 ? ['두 기전력이 같다', '차전압이 없어 순환전류가 없다']
      : kind === 'size'
        ? [`차전압 ${pct(diff)}%, 무효순환전류 ${pct1(size(i))}%`, amount > 0 ? '1호기는 감자, 2호기는 증자' : '1호기는 증자, 2호기는 감자']
        : [`차전압 ${pct(diff)}%, 동기화전류 ${pct1(size(i))}%`, `유효전력 ${pct(lead.p)}%: ${lead.p > 0 ? '1호기 → 2호기' : '2호기 → 1호기'}`];
  const name = (p: [number, number], label: string, color: string, dy: number) => <text x={p[0] + 8} y={p[1] + dy} fontSize="13" fill={color}>{svgSub(label)}</text>;
  return (
    <svg className="viz-svg" viewBox="0 0 360 196" role="img" aria-label="두 발전기의 기전력과 그 차, 순환전류의 벡터도">
      <Arrow x1={OX} y1={OY - gap} x2={e1[0]} y2={e1[1]} color="var(--text)" width={1.5} dashed head={9} />
      <Arrow x1={OX} y1={OY + gap} x2={e2[0]} y2={e2[1]} color="var(--muted)" width={1.5} dashed head={9} />
      {diff > 1e-9 && <Arrow x1={e2[0]} y1={kind === 'size' ? OY : e2[1]} x2={e1[0]} y2={kind === 'size' ? OY : e1[1]} color="var(--ph-a)" width={2.6} head={9} />}
      {size(i) > 1e-9 && <Arrow x1={OX} y1={OY} x2={tip[0]} y2={tip[1]} color="var(--flow)" width={2.6} head={9} />}
      {kind === 'phase' && amount !== 0 ? <>
        {name(e1, 'E_1', 'var(--text)', a[1] > 0 ? -2 : 12)}
        {name(e2, 'E_2', 'var(--muted)', b[1] > 0 ? -2 : 12)}
      </> : <>
        <text x={OX + 110} y={OY - 12} fontSize="13" fill="var(--text)">{svgSub('E_1')}</text>
        <text x={OX + 110} y={OY + 22} fontSize="13" fill="var(--muted)">{svgSub('E_2')}</text>
      </>}
      {diff > 1e-9 && <text x={side} y={20} fontSize="12" fill="var(--ph-a)">{svgSub('차전압 E_1−E_2')}</text>}
      {size(i) > 1e-9 && <text x={side} y={38} fontSize="12" fill="var(--flow)">{svgSub('순환전류 I_c')}</text>}
      <text x={14} y={172} fontSize="13" fill="var(--text)">{lines[0]}</text>
      <text x={14} y={190} fontSize="13" fill="var(--text)">{lines[1]}</text>
    </svg>
  );
}

/** 기전력의 크기가 다르면 무효전류가, 위상이 다르면 유효전류가 두 발전기 사이를 돌며 어긋남을 되돌린다 */
export default function SyncCirculate() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [kind, setKind] = useState<Mismatch>('size');
  const [amount, setAmount] = useState(RANGE.size.start);
  const list = useMemo<Wave[]>(() => {
    const w = waves(kind, amount);
    return [
      { label: '1호기', color: 'var(--text)', f: w.e1, dash: true },
      { label: '2호기', color: 'var(--muted)', f: w.e2, dash: true },
      { label: '차전압', color: 'var(--ph-a)', f: (wt) => w.e1(wt) - w.e2(wt) },
      { label: '순환전류', color: 'var(--flow)', f: (wt) => (kind === 'shape' ? SHAPE_ZOOM : ZOOM) * w.current(wt) },
    ];
  }, [kind, amount]);
  const r = RANGE[kind];
  return (
    <FigFrame title="순환전류" host={host}>
      {() => (
        <>
          <Phasor kind={kind} amount={amount} />
          <Waves clock={clock} waves={list} range={[-1.3, 1.3]} height={104} label="두 기전력, 그 차, 순환전류의 파형" />
          <div className="fig-body">
            <TimeBar clock={clock} format={(q) => `${Math.round(q * 360)}°`} label="위상 ωt" />
            <Seg label="어긋난 것" options={KINDS} value={kind} onChange={(k) => { setKind(k); setAmount(RANGE[k].start); }} />
            {kind === 'size'
              ? <Slider label={r.label} min={80} max={120} step={5} value={Math.round(100 * (1 - amount))} onChange={(v) => setAmount((100 - v) / 100)} format={(v) => `${v}%`} />
              : <Slider label={r.label} min={r.min} max={r.max} step={r.step} value={amount} onChange={setAmount} format={(v) => (kind === 'phase' ? `${minus(v)}°` : `${Math.round(100 * v)}%`)} />}
            <p className="fig-note">{htmlSub('X_s')}가 정격의 100%인 같은 두 대이고 저항과 부하는 뺐다. %는 정격전압·전류·용량(1상)에 견준 값이며, 전류는 {kind === 'shape' ? SHAPE_ZOOM : ZOOM}배로 그렸다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
