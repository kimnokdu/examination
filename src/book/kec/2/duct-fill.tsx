import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { FILL, fillRatio, maxWires, type Use } from './wiring.math';

const USES = [{ value: 'power', label: '전력선(20 %)' }, { value: 'control', label: '제어선만(50 %)' }] as const;
const AREAS = [{ value: 12, label: '12 mm²' }, { value: 20, label: '20 mm²' }, { value: 35, label: '35 mm²' }] as const;
/** 덕트 안쪽 100 mm × 50 mm, 1 mm 를 3 픽셀로 */
const [WIDE, TALL, K] = [100, 50, 3];
/** 가닥 굵기마다의 막대 끝. 전력선의 한도를 넘길 수 있고 그림 안에 들어온다 */
const MAX: Record<number, number> = { 12: 120, 20: 80, 35: 60 };

/** 덕트에 전선을 늘려 가며 넣을 수 있는 가닥수가 단면적의 비율로 정해지는 것을 본다 */
export default function DuctFill() {
  const [use, setUse] = useState<Use>('power');
  const [area, setArea] = useState(20);
  const [chosen, setCount] = useState(30);
  const count = Math.min(chosen, MAX[area]);
  const ratio = fillRatio(count, area, WIDE * TALL);
  const most = maxWires(area, WIDE * TALL, use);
  const over = count > most;
  const d = K * Math.sqrt((4 * area) / Math.PI);
  const cols = Math.floor((WIDE * K) / d);
  return (
    <FigFrame title="금속덕트에 넣는 전선의 양">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 214" role="img" aria-label={`안쪽 5000 mm²인 덕트에 ${area} mm² 전선 ${count}가닥`}>
            <rect x={30} y={30} width={WIDE * K} height={TALL * K} fill="none" stroke="var(--text)" strokeWidth={3} />
            {Array.from({ length: count }, (_, i) => (
              <circle key={i} cx={30 + d * (i % cols) + d / 2 + 1} cy={30 + TALL * K - d * Math.floor(i / cols) - d / 2 - 2} r={d / 2 - 0.8}
                fill={i < most ? 'var(--m-copper, #c97b4a)' : 'var(--bad)'} stroke="var(--muted)" strokeWidth={1} />
            ))}
            <text x={180} y={20} textAnchor="middle" fontSize="12" fill="var(--text)">안쪽 100 mm × 50 mm = 5000 mm²</text>
            <text x={180} y={204} textAnchor="middle" fontSize="14" fontWeight={700} fill={over ? 'var(--bad)' : 'var(--text)'}>{`${count * area} mm² = ${(ratio * 100).toFixed(1)} % (${over ? '한도를 넘었다' : '한도 안'})`}</text>
          </svg>
          <div className="fig-body">
            <Seg label="회로" options={USES} value={use} onChange={setUse} />
            <Seg label="전선 한 가닥의 단면적(피복 포함)" options={AREAS} value={area} onChange={setArea} />
            <Slider label="가닥수" min={1} max={MAX[area]} step={1} value={count} onChange={setCount} format={(v) => `${v}가닥`} />
            <p className="fig-note" style={{ minHeight: '3.4em' }}>{`한도 ${5000 * FILL[use]} mm²를 ${area} mm²로 나누면 ${most}가닥까지다. 전선의 굵기는 보기 값이다.`}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
