import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { COLS, moments, net, ROWS, type Kind } from './magnet-kinds.math';

const KINDS: { value: Kind; label: string }[] = [
  { value: 'dia', label: '반자성' }, { value: 'para', label: '상자성' }, { value: 'ferro', label: '강자성' }, { value: 'anti', label: '반강자성' }, { value: 'ferri', label: '페리자성' },
];
const ABOUT: Record<Kind, [string, string]> = {
  dia: ['원자마다의 자석이 처음에는 0(점)이다.', '자계를 걸면 자계와 반대쪽의 작은 자석이 생긴다.'],
  para: ['원자 자석은 있지만 제각각이라 서로 지운다.', '자계를 걸면 자계 쪽으로 아주 조금 기운다.'],
  ferro: ['이웃끼리 나란하다. 위아래 두 자구가 서로 지운다.', '자계를 걸면 반대 자구가 넘어와 모두 나란해진다.'],
  anti: ['이웃이 서로 반대이고 크기가 같아 지운다.', '자계를 걸면 자계 쪽으로 아주 조금 기운다.'],
  ferri: ['이웃은 반대지만 크기가 달라 자구마다 남는다.', '자계를 걸면 반대 자구가 넘어와 강자성처럼 끌린다.'],
};

/** 화살표 한 개. 가운데가 (x, y) 이고 길이가 0 에 가까우면 점 */
function Moment({ x, y, v, color, size }: { x: number; y: number; v: readonly [number, number]; color: string; size: number }) {
  const len = Math.hypot(v[0], v[1]);
  if (len === 0) return <circle cx={x} cy={y} r={3} fill={color} stroke="none" />;
  const [ux, uy] = [v[0] / len, -v[1] / len];
  // 아주 짧은 화살표도 방향이 읽히게 9 보다 줄이지 않는다
  const L = Math.max(9, size * len);
  const head = Math.min(11, L * 0.75);
  const at = (along: number, across = 0) => `${(x + ux * along - uy * across).toFixed(1)} ${(y + uy * along + ux * across).toFixed(1)}`;
  return (
    <g>
      <path d={`M${at(-L / 2)}L${at(L / 2 - head)}`} stroke={color} strokeWidth={3} fill="none" />
      <path d={`M${at(L / 2)}L${at(L / 2 - head, head * 0.6)}L${at(L / 2 - head, -head * 0.6)}Z`} fill={color} stroke="none" />
    </g>
  );
}

/** 원자 자석이 어떻게 늘어서느냐가 자화의 세기(합)를 정하고, 그것이 자성체를 가른다 */
export default function MagnetKinds() {
  const [kind, setKind] = useState<Kind>('para');
  const [h, setH] = useState(0);
  const sum = net(kind, h);
  const bar = Math.sign(sum) * Math.max(sum === 0 ? 0 : 9, Math.abs(sum) * 150);
  return (
    <FigFrame title="원자 자석의 배열">
      {() => (
        <div className="fig-body">
          <Seg label="자성의 종류" options={KINDS} value={kind} onChange={setKind} />
          <svg className="viz-svg" viewBox="0 0 360 262" role="img" aria-label="원자 자석의 배열과 그 합">
            <text x={14} y={20} fontSize="12" fill="var(--ph-b)">{h > 0 ? '외부 자계 H' : '외부 자계 없음'}</text>
            {h > 0 && (
              <g>
                <path d={`M120 16H${120 + 200 * h}`} stroke="var(--ph-b)" strokeWidth={4} fill="none" />
                <path d={`M${134 + 200 * h} 16L${119 + 200 * h} 8V24Z`} fill="var(--ph-b)" stroke="none" />
              </g>
            )}
            <rect x={14} y={32} width={332} height={170} rx={10} fill="var(--surface-2)" stroke="var(--line)" />
            {(kind === 'ferro' || kind === 'ferri') && <path d="M14 117H346" stroke="var(--muted)" strokeDasharray="5 4" fill="none" />}
            {moments(kind, h).map((v, n) => <Moment size={kind === 'anti' ? 29 : 36} key={n} x={42 + (n % COLS) * 55} y={54 + Math.floor(n / COLS) * (166 / ROWS)} v={v} color="var(--text)" />)}
            <text x={14} y={226} fontSize="12" fill="var(--ph-c)">합(자화 J)</text>
            <path d="M180 216V248" stroke="var(--muted)" fill="none" />
            {sum !== 0 && <Moment size={36} x={180 + bar / 2} y={232} v={[bar / 36, 0]} color="var(--ph-c)" />}
            <text x={sum < 0 ? 188 : 172} y={236} fontSize="12" fill="var(--ph-c)" textAnchor={sum < 0 ? 'start' : 'end'}>{sum === 0 ? '0' : ''}</text>
            <text x={14} y={256} fontSize="12" fill="var(--muted)">{sum === 0 ? '남는 것이 없다' : sum < 0 ? '합이 자계와 반대쪽' : kind === 'para' || kind === 'anti' ? '자계 쪽으로 아주 조금 남는다' : '자계 방향으로 남는다'}</text>
          </svg>
          <Slider label="외부 자계" min={0} max={1} step={0.1} value={h} onChange={setH} format={(v) => `${Math.round(v * 100)}%`} />
          <p className="fig-note">{ABOUT[kind][0]} {ABOUT[kind][1]}</p>
          <p className="legend-row"><span>반자성·상자성·반강자성의 변화는 아주 크게 늘려 그렸고, 셋 사이의 크기는 견주지 않는다. 아주 짧은 화살표는 방향이 보이게 길게 그렸다.</span></p>
        </div>
      )}
    </FigFrame>
  );
}
