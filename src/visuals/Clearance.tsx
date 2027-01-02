import { useState } from 'react';
import { Figure } from './common/Figure';
import { Slider } from './common/Slider';
import { Arrow } from './common/Arrow';
import { useSyncedState } from './common/useSyncedState';
import { emph, f1, f2 } from './common/geom';
import { specialHvHeight, specialHvSteps } from './math/clearance';
import { isFocus, type VisualBaseProps } from './types';

type Props = VisualBaseProps & { mode?: 'overhead' | 'special' | 'underground' | string; kv?: number; mountain?: boolean };

const VIEW = '0 0 360 240';

function Dim({ x, y1, y2, label, color, anchor = 'start', onFill = false }: { x: number; y1: number; y2: number; label: string; color: string; anchor?: 'start' | 'end'; onFill?: boolean }) {
  return (
    <g>
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={color} strokeWidth={1.4} />
      <line x1={x - 4} y1={y1} x2={x + 4} y2={y1} stroke={color} strokeWidth={1.4} />
      <line x1={x - 4} y1={y2} x2={x + 4} y2={y2} stroke={color} strokeWidth={1.4} />
      <text className={onFill ? 'on-fill' : undefined} x={x + (anchor === 'start' ? 6 : -6)} y={(y1 + y2) / 2 + 4} fontSize="12" textAnchor={anchor} fill={color}>{label}</text>
    </g>
  );
}

function Overhead({ focus }: Props) {
  const base = 190;
  const S = 20;
  const cols = [
    { key: 'road', cx: 50, h: 6, name: '도로 횡단', sub: '노면 기준' },
    { key: 'rail', cx: 140, h: 6.5, name: '철도·궤도', sub: '레일면 기준' },
    { key: 'bridge', cx: 230, h: 3.5, name: '횡단보도교', sub: '노면 기준' },
    { key: 'other', cx: 316, h: 5, name: '기타', sub: '지표 기준' },
  ];
  return (
    <Figure viewBox={VIEW} title="저·고압 가공전선 높이" caption="KEC 222.7·332.5 · 저·고압 가공전선의 지표상 높이">
      <line x1={8} y1={base} x2={352} y2={base} stroke="var(--line)" strokeWidth={1.4} />
      {cols.map((c) => {
        const E = emph(focus, c.key, 'var(--cc)', 2.2);
        const y = base - c.h * S;
        return (
          <g key={c.key}>
            {c.key === 'road' && <g><rect x={c.cx - 36} y={base} width={72} height={5} fill="var(--muted)" stroke="none" opacity={0.5} /><line x1={c.cx - 30} y1={base + 2.5} x2={c.cx + 30} y2={base + 2.5} stroke="var(--bg)" strokeWidth={1} strokeDasharray="6 4" /></g>}
            {c.key === 'rail' && <g stroke="var(--muted)" strokeWidth={1.6}><line x1={c.cx - 34} y1={base - 3} x2={c.cx + 34} y2={base - 3} /><line x1={c.cx - 34} y1={base + 3} x2={c.cx + 34} y2={base + 3} />{[-28, -14, 0, 14, 28].map((d) => <line key={d} x1={c.cx + d} y1={base - 5} x2={c.cx + d} y2={base + 5} strokeWidth={1} />)}</g>}
            {c.key === 'bridge' && <g stroke="var(--muted)" strokeWidth={1.6}><line x1={c.cx - 34} y1={base} x2={c.cx + 34} y2={base} strokeWidth={4} /><line x1={c.cx - 28} y1={base} x2={c.cx - 28} y2={base + 12} /><line x1={c.cx + 28} y1={base} x2={c.cx + 28} y2={base + 12} /></g>}
            {c.key === 'other' && <path d={`M${c.cx - 30} ${base + 4} H${c.cx + 30}`} stroke="var(--ok)" strokeWidth={3} opacity={0.6} fill="none" />}
            <line x1={c.cx - 34} y1={y} x2={c.cx + 34} y2={y} stroke={E.color} strokeWidth={E.width} />
            <circle cx={c.cx - 34} cy={y} r={2.5} fill={E.color} stroke="none" />
            <circle cx={c.cx + 34} cy={y} r={2.5} fill={E.color} stroke="none" />
            <Dim x={c.cx - 20} y1={y} y2={base} label={`${c.h} m`} color={isFocus(focus, c.key) ? E.color : 'var(--muted)'} />
            <text x={c.cx} y={base + 26} fontSize="11" textAnchor="middle" fill="currentColor">{c.name}</text>
            <text x={c.cx} y={base + 40} fontSize="11" textAnchor="middle" fill="var(--muted)">{c.sub}</text>
          </g>
        );
      })}
    </Figure>
  );
}

function Special({ kv: kvProp = 345, mountain: mtProp = false, focus }: Props) {
  const [kv, setKv] = useSyncedState(kvProp);
  const [mt, setMt] = useSyncedState(mtProp);
  const h = specialHvHeight(kv, mt);
  const kvText = String(Number(kv.toFixed(1)));
  const base = mt ? 5 : 6;
  const steps = specialHvSteps(kv);
  const formula = kv <= 35 ? '35 kV 이하 → 5 m'
    : kv <= 160 ? `35 kV 초과 160 kV 이하 → ${base} m${mt ? ' (산지)' : ''}`
      : `${base} + ⌈(${kvText}−160)/10⌉ × 0.12 = ${base} + ${steps} × 0.12 = ${f2(h)} m`;
  const H = emph(focus, 'height', 'var(--cc)', 2.4);
  const g = 205;
  const y = g - h * 10;
  return (
    <Figure
      viewBox={VIEW}
      title="특고압 가공전선 높이"
      caption={`KEC 333.7 · ${kvText} kV${mt ? ' · 산지' : ''} → 지표상 ${f2(h)} m`}
      controls={
        <>
          <Slider label="전압" min={22.9} max={765} step={0.1} value={kv} onChange={setKv} format={(v) => `${Number(v.toFixed(1))} kV`} />
          <div className="seg">
            <button type="button" aria-pressed={!mt} onClick={() => setMt(false)}>일반 장소</button>
            <button type="button" aria-pressed={mt} onClick={() => setMt(true)}>산지 등</button>
          </div>
        </>
      }
    >
      <text x={180} y={22} fontSize="11" textAnchor="middle" fill="currentColor">{formula}</text>
      {mt && <path d={`M70 ${g} Q180 ${g - 36} 290 ${g} Z`} fill="var(--ok)" stroke="none" opacity={0.25} />}
      <line x1={8} y1={g} x2={352} y2={g} stroke="var(--line)" strokeWidth={1.4} />
      {[70, 290].map((x) => (
        <g key={x} stroke="var(--text)" strokeWidth={2.2}>
          <line x1={x} y1={g} x2={x} y2={y - 8} />
          <line x1={x - 12} y1={y - 8} x2={x + 12} y2={y - 8} />
        </g>
      ))}
      <line x1={70} y1={y} x2={290} y2={y} stroke={H.color} strokeWidth={H.width} />
      <Arrow x1={180} y1={g} x2={180} y2={y} color={H.color} width={Math.max(1.6, H.width - 1)} head={8} />
      <Arrow x1={180} y1={y} x2={180} y2={g} color={H.color} width={Math.max(1.6, H.width - 1)} head={8} />
      <text x={188} y={(g + y) / 2 + 4} fontSize="13" fill={H.color}>{f2(h)} m</text>
    </Figure>
  );
}

function Underground({ focus }: Props) {
  const D = emph(focus, 'direct', 'var(--pw)', 2);
  const U = emph(focus, 'duct', 'var(--cc)', 2);
  const g = 45;
  const S = 80;
  const dim = (cur: { color: string }) => (isFocus(focus, 'direct') || isFocus(focus, 'duct') ? cur.color : 'var(--muted)');
  const items = [
    { x: 62, d: 1, kind: 'cable', group: 'direct', sub: '중량물 압력 우려' },
    { x: 140, d: 0.6, kind: 'cable', group: 'direct', sub: '기타' },
    { x: 222, d: 1, kind: 'duct', group: 'duct', sub: '중량물 압력 우려' },
    { x: 306, d: 0.6, kind: 'duct', group: 'duct', sub: '압력 우려 없음' },
  ] as const;
  return (
    <Figure viewBox={VIEW} title="지중전선로 매설 깊이" caption="KEC 334.1 · 중량물 압력을 받을 우려가 있는 곳 1.0 m 이상, 기타 0.6 m 이상">
      <rect x={0} y={g} width={360} height={170} fill="var(--surface-2)" stroke="none" opacity={0.7} />
      <line x1={0} y1={g} x2={360} y2={g} stroke="var(--text)" strokeWidth={1.8} />
      <text x={101} y={26} fontSize="12" textAnchor="middle" fill={D.color}>직접 매설식</text>
      <text x={264} y={26} fontSize="12" textAnchor="middle" fill={U.color}>관로식</text>
      {items.map((it) => {
        const E = it.group === 'direct' ? D : U;
        const top = g + it.d * S;
        return (
          <g key={it.x}>
            {it.kind === 'cable'
              ? <circle cx={it.x} cy={top + 8} r={8} fill={E.color} stroke="none" />
              : (
                <g>
                  <rect x={it.x - 14} y={top} width={28} height={22} fill="none" stroke={E.color} strokeWidth={E.width} />
                  <circle cx={it.x} cy={top + 11} r={6} fill={E.color} stroke="none" />
                </g>
              )}
            <Dim x={it.x - 22} y1={g} y2={top} label={`${f1(it.d)} m`} color={dim(E)} anchor="end" onFill />
            <text className="on-fill" x={it.x} y={top + 44} fontSize="11" textAnchor="middle" fill="currentColor">{it.sub}</text>
          </g>
        );
      })}
    </Figure>
  );
}

export default function Clearance(props: Props) {
  if (props.mode === 'special') return <Special {...props} />;
  if (props.mode === 'underground') return <Underground {...props} />;
  return <Overhead {...props} />;
}
