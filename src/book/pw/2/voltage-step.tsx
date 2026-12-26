import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { stepUp, type Keep } from './short-line.math';

const ROWS = [
  { key: 'power', name: '보내는 전력' },
  { key: 'area', name: '전선 단면적' },
  { key: 'drop', name: '전압강하' },
  { key: 'dropRate', name: '전압강하율' },
  { key: 'loss', name: '손실 전력' },
  { key: 'lossRate', name: '손실률' },
] as const;
const KEEP: { value: Keep; label: string }[] = [
  { value: 'same', label: '전선·전력 그대로' },
  { value: 'wire', label: '전력·손실률 그대로' },
  { value: 'power', label: '전선·손실률 그대로' },
];
const NOTE: Record<Keep, string> = {
  same: '같은 전선으로 같은 전력을 보낸다. 전류가 1/n 이 되어 강하는 1/n, 강하율과 손실률은 1/n² 이 된다.',
  wire: '같은 전력을 같은 손실률로 보낸다. 전류가 1/n 이라 전선 단면적을 1/n² 로 줄여도 된다. 저항은 n² 배가 되어 강하도 n 배다.',
  power: '같은 전선에서 손실률을 그대로 두면 보낼 수 있는 전력이 n² 배가 된다. 전류는 n 배다.',
};
/** 막대가 시작하는 자리, 한 칸(1배)의 길이(px). n² 은 최대 16 */
const [BX, W] = [86, 236];

/** 전압을 n 배로 올리면 무엇을 그대로 두느냐에 따라 1/n, 1/n², n² 이 갈린다 */
export default function VoltageStep() {
  const [n, setN] = useState(2);
  const [keep, setKeep] = useState<Keep>('same');
  const v = stepUp(n, keep);
  const top = Math.max(1, ...ROWS.map((r) => v[r.key]));
  const unit = W / top;
  const show = (x: number) => `${+x.toFixed(x >= 1 ? 2 : 3)}배`;
  return (
    <FigFrame title="전압을 n배로 올리면">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 196" role="img" aria-label="전압을 올렸을 때 처음에 견준 배수">
            {ROWS.map((r, i) => {
              const y = 10 + i * 30;
              const x = v[r.key];
              return (
                <g key={r.key}>
                  <text x={BX - 6} y={y + 13} fontSize="12" textAnchor="end">{r.name}</text>
                  <rect x={BX} y={y} width={Math.max(1.5, x * unit * 0.82)} height={17} rx={2} fill={x > 1.001 ? 'var(--ph-a)' : x < 0.999 ? 'var(--ph-b)' : 'var(--muted)'} />
                  <text x={BX + Math.max(1.5, x * unit * 0.82) + 6} y={y + 13} fontSize="12">{show(x)}</text>
                </g>
              );
            })}
          </svg>
          <div className="fig-body">
            <Seg label="그대로 두는 것" options={KEEP} value={keep} onChange={setKeep} />
            <Slider label="전압 n배" min={1} max={4} step={0.5} value={n} onChange={setN} format={(x) => `${x}배`} />
            <p className="fig-note">{NOTE[keep]}</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
