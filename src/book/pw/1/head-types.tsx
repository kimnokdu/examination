import { useState } from 'react';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { bed, DIVERT, divertHead, plan, type HeadKind } from './head-types.math';

const X = (x: number) => 12 + x * 2.95;
const Y = (h: number) => 232 - h * 1.75;
const WATER = 'var(--pole-s)';
const NOTE: Record<HeadKind, string> = {
  channel: '낮은 막이로 물길만 돌리고, 기울기가 완만한 수로로 멀리 끌고 간 다음 떨어뜨린다. 강바닥이 급하게 내려가는 곳에 맞다.',
  dam: '높은 댐으로 수면을 올리고 댐 바로 아래에 발전소를 둔다. 낙차는 거의 댐의 높이에서 나온다. 강바닥이 완만하고 물이 많은 곳에 맞다.',
  both: '댐으로 수면을 올린 물을 수로로 더 낮은 곳까지 끌고 간다. 댐의 높이와 강의 기울기를 함께 얻는다.',
  divert: '산 너머에 훨씬 낮은 골짜기가 있으면, 물길을 뚫어 그쪽으로 보낸다. 댐의 수면에서 발전소까지의 높이 차가 총낙차다.',
};
const KINDS = [{ value: 'channel', label: '수로식' }, { value: 'dam', label: '댐식' }, { value: 'both', label: '댐수로식' }, { value: 'divert', label: '유역변경식' }] as const;

function Station({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={X(x) - 2} y={Y(y) - 13} width={18} height={13} rx={2} fill="var(--m-paint)" stroke="var(--text)" strokeWidth={1.2} />
      <text x={X(x) - 22} y={Y(y) + 16} textAnchor="middle" fontSize="12">발전소</text>
    </g>
  );
}
/** 낙차의 치수: 위 수면에서 발전소까지 */
function Height({ from, x0, top, bottom }: { from: number; x0: number; top: number; bottom: number }) {
  return (
    <g>
      <path d={`M${X(x0)} ${Y(top)} H352 M${X(from)} ${Y(bottom)} H352`} stroke="var(--muted)" strokeWidth={1} strokeDasharray="4 3" fill="none" />
      <Arrow x1={346} y1={(Y(top) + Y(bottom)) / 2} x2={346} y2={Y(top)} color="var(--text)" width={1.6} />
      <Arrow x1={346} y1={(Y(top) + Y(bottom)) / 2} x2={346} y2={Y(bottom)} color="var(--text)" width={1.6} />
      <text x={340} y={(Y(top) + Y(bottom)) / 2 + 4} textAnchor="end" fontSize="13">총낙차</text>
    </g>
  );
}

function River({ kind }: { kind: Exclude<HeadKind, 'divert'> }) {
  const p = plan(kind);
  const top = bed(p.dam.x) + p.dam.h;
  const back = p.dam.x - p.dam.h; // 막힌 물이 상류로 뻗는 끝(강바닥과 만나는 곳)
  const up = Math.max(0, back);
  const inlet = top - Math.min(3, p.dam.h - 1);
  return (
    <g>
      <path d={`M${X(0)} ${Y(bed(0))} L${X(100)} ${Y(bed(100))} L${X(100)} 250 L${X(0)} 250 Z`} fill="var(--m-iron)" opacity={0.3} />
      <path d={`M${X(up)} ${Y(top)} H${X(p.dam.x)} V${Y(bed(p.dam.x))} L${X(up)} ${Y(bed(up))} Z`} fill={WATER} opacity={0.55} />
      <path d={`M${X(0)} ${Y(bed(0))} L${X(100)} ${Y(bed(100))}`} stroke={WATER} strokeWidth={3} fill="none" />
      <path d={`M${X(p.dam.x)} ${Y(bed(p.dam.x)) + 3} V${Y(top) - 3} H${X(p.dam.x) + 6} L${X(p.dam.x) + 11} ${Y(bed(p.dam.x + 4))} Z`} fill="var(--m-steel)" stroke="var(--text)" strokeWidth={1.2} />
      {p.tank.x > p.dam.x && (
        <>
          <path d={`M${X(p.dam.x)} ${Y(inlet)} L${X(p.tank.x)} ${Y(inlet - (p.tank.x - p.dam.x) * 0.08)}`} stroke={WATER} strokeWidth={4} fill="none" />
          <text x={X((p.dam.x + p.tank.x) / 2)} y={Y(inlet) - 9} textAnchor="middle" fontSize="12">수로</text>
        </>
      )}
      <path d={`M${X(p.tank.x)} ${Y(p.tank.x > p.dam.x ? inlet - (p.tank.x - p.dam.x) * 0.08 : inlet)} L${X(p.plant.x)} ${Y(p.plant.y) - 6}`} stroke={WATER} strokeWidth={6} fill="none" />
      <text x={X(p.plant.x) + 4} y={Y(p.plant.y) - 24} fontSize="12">수압관</text>
      <text x={X(p.dam.x) + (kind === 'channel' ? 30 : 4)} y={Y(top) - 9} fontSize="12" textAnchor="middle">{kind === 'channel' ? '낮은 막이' : '댐'}</text>
      <Station x={p.plant.x} y={p.plant.y} />
      <Height from={p.plant.x + 6} x0={p.dam.x} top={top} bottom={p.plant.y} />
    </g>
  );
}

function Divert() {
  const { dam, tank, plant } = DIVERT;
  const top = dam.base + dam.h;
  const land = [[0, 92], [8, 72], [16, 70], [24, 74], [44, 108], [68, 80], [84, 16], [92, 12], [100, 20]];
  return (
    <g>
      <path d={`M${land.map(([x, h]) => `${X(x)} ${Y(h)}`).join(' L')} L${X(100)} 250 L${X(0)} 250 Z`} fill="var(--m-iron)" opacity={0.3} />
      <path d={`M${X(1.6)} ${Y(top - 2)} H${X(dam.x)} V${Y(dam.base)} L${X(8)} ${Y(72)} Z`} fill={WATER} opacity={0.55} />
      <path d={`M${X(dam.x)} ${Y(dam.base) + 3} V${Y(top)} H${X(dam.x) + 6} L${X(dam.x) + 11} ${Y(dam.base)} Z`} fill="var(--m-steel)" stroke="var(--text)" strokeWidth={1.2} />
      <path d={`M${X(dam.x)} ${Y(top - 4)} L${X(tank.x)} ${Y(tank.y)}`} stroke={WATER} strokeWidth={4} strokeDasharray="7 3" fill="none" />
      <path d={`M${X(tank.x)} ${Y(tank.y)} L${X(plant.x)} ${Y(plant.y) - 6}`} stroke={WATER} strokeWidth={6} fill="none" />
      <text x={X(dam.x) + 4} y={Y(top) - 9} fontSize="12" textAnchor="middle">댐</text>
      <text x={X(44)} y={Y(108) - 6} fontSize="12" textAnchor="middle">산</text>
      <text x={X(42)} y={Y(top - 4) + 24} fontSize="12" textAnchor="middle">산을 뚫은 수로</text>
      <text x={X(78) + 8} y={Y(52)} fontSize="12">수압관</text>
      <Station x={plant.x} y={plant.y} />
      <Height from={plant.x + 6} x0={dam.x} top={top} bottom={plant.y} />
    </g>
  );
}

/** 네 방식은 낙차를 어디에서 얻는지가 다르다 */
export default function HeadTypes() {
  const [kind, setKind] = useState<HeadKind>('channel');
  const p = kind === 'divert' ? null : plan(kind);
  return (
    <FigFrame title="낙차를 얻는 네 가지 방식">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 252" role="img" aria-label={`${KINDS.find((k) => k.value === kind)!.label} 발전소의 옆모습`}>
            {kind === 'divert' ? <Divert /> : <River kind={kind} />}
          </svg>
          <p className="legend-row">
            {p ? <><span>댐(막이)이 번 높이 <output>{p.byDam.toFixed(0)} m</output></span><span>강의 기울기에서 번 높이 <output>{p.byChannel.toFixed(0)} m</output></span></>
              : <span>댐의 수면에서 발전소까지 <output>{divertHead()} m</output></span>}
          </p>
          <Seg label="방식" options={KINDS} value={kind} onChange={setKind} />
          <p className="fig-note">{NOTE[kind]} 높이는 보기의 값이고 세로를 키워 그렸다.</p>
        </div>
      )}
    </FigFrame>
  );
}
