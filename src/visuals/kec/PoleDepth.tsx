import { Figure } from '../common/Figure';
import { Slider } from '../common/Slider';
import { Seg } from '../common/Seg';
import { Axes, makeScale } from '../common/plot';
import { useSyncedState } from '../common/useSyncedState';
import { emph } from '../common/geom';
import { poleDepth, type PoleLoad } from '../math/kec';
import { isFocus, type VisualBaseProps } from '../types';

type Props = VisualBaseProps & { len?: number; load?: PoleLoad | string };

const sc = makeScale({ x0: 215, x1: 345, y0: 50, y1: 180 }, [8, 20], [0, 3.5]);
const GROUND = 205;
const M = 9; // 1 m = 9px
const LOADS = [
  { value: 'light', label: '6.8 kN 이하' },
  { value: 'heavy', label: '6.8 초과 9.8 kN 이하' },
] as const;
/** [시작 전장, 끝 전장] 마다 끊어 그린다. 경계값은 앞 구간의 값이라 시작점만 살짝 안쪽에서 잰다 */
const PIECES: Record<PoleLoad, [number, number][]> = { light: [[8, 15], [15, 16], [16, 20]], heavy: [[14, 15], [15, 20]] };
const depthText = (d: number) => (Math.abs(d * 10 - Math.round(d * 10)) < 1e-6 ? d.toFixed(1) : d.toFixed(2));

export default function PoleDepth({ len: lenProp = 12, load: loadProp = 'light', focus }: Props) {
  const [rawLen, setLen] = useSyncedState(lenProp);
  const [rawLoad, setLoad] = useSyncedState<string>(loadProp);
  const load: PoleLoad = rawLoad === 'heavy' ? 'heavy' : 'light';
  const min = load === 'heavy' ? 14 : 8;
  const len = Math.min(20, Math.max(min, rawLen));
  const d = poleDepth(len, load)!;
  const eq = Math.abs(d * 100 - Math.round(d * 100)) < 1e-6 ? '=' : '≈';
  const rule = load === 'heavy' ? `전장 ${len} m 철근 콘크리트주 → ${len <= 15 ? `${len}/6` : '2.5'} + 0.3 ${eq} ${depthText(d)} m 이상`
    : len <= 15 ? `전장 ${len} m → ${len}/6 ${eq} ${depthText(d)} m 이상`
    : len <= 16 ? '15 m 초과 16 m 이하 → 2.5 m 이상'
    : '16 m 초과 20 m 이하 철근 콘크리트주 → 2.8 m 이상';
  const caption = `${rule} (설계하중 ${load === 'heavy' ? '6.8 kN 초과 9.8 kN 이하' : '6.8 kN 이하'}, 연약 지반 제외)`;
  const L = emph(focus, 'len', 'currentColor', 1.4);
  const D = emph(focus, 'depth', 'var(--warn)', 1.6);
  const onL = isFocus(focus, 'len');
  const onD = isFocus(focus, 'depth');
  const top = GROUND - (len - d) * M;
  const bottom = GROUND + d * M;
  return (
    <Figure
      viewBox="0 0 360 260"
      title="전주의 전장에 따른 매설 깊이"
      caption={caption}
      controls={
        <>
          <Slider label="전장 L" min={min} max={20} step={1} value={len} onChange={setLen} format={(v) => `${v} m`} />
          <Seg label="설계하중" options={LOADS} value={load} onChange={(v) => { setLoad(v); if (v === 'heavy' && rawLen < 14) setLen(14); }} />
        </>
      }
    >
      <rect x={10} y={GROUND} width={180} height={48} fill="var(--muted)" fillOpacity={0.16} />
      <line x1={10} y1={GROUND} x2={190} y2={GROUND} stroke="currentColor" strokeWidth={1.4} />
      <text x={188} y={GROUND - 6} fontSize="11" textAnchor="end" fill="var(--muted)">지표</text>
      <line x1={104} y1={top} x2={104} y2={bottom} stroke="currentColor" strokeWidth={7} />
      <path d={`M72 ${top} V${bottom} M67 ${top} H77 M67 ${bottom} H77`} fill="none" stroke={L.color} strokeWidth={L.width} />
      <text x={66} y={(top + bottom) / 2 + 4} fontSize={onL ? 13 : 11} fontWeight={onL ? 700 : 400} textAnchor="end" fill={L.color}>{`전장 ${len} m`}</text>
      <path d={`M122 ${GROUND} V${bottom} M117 ${GROUND} H127 M117 ${bottom} H127`} fill="none" stroke={D.color} strokeWidth={D.width} />
      <text x={112} y={bottom + 17} fontSize={onD ? 14 : 12} fontWeight={onD ? 700 : 400} fill="var(--warn)">{`매설 ${depthText(d)} m`}</text>

      <Axes s={sc} xTicks={[8, 12, 15, 20]} yTicks={[0, 1, 2, 3]} xLabel="전장 [m]" yLabel="매설 깊이 [m]" />
      {PIECES[load].map(([a, b]) => <path key={a} d={sc.path((l) => poleDepth(Math.max(l, a + 1e-6), load)!, a, b, 2)} fill="none" stroke="var(--cc)" strokeWidth={2.4} />)}
      <circle cx={sc.x(len)} cy={sc.y(d)} r={onD ? 7 : 4.5} fill="var(--warn)" stroke={onD ? 'var(--accent)' : 'none'} strokeWidth={2.5} />
    </Figure>
  );
}
