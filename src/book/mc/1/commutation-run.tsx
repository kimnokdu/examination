import { useId, useRef, useState } from 'react';
import { RichText } from '../../../components/RichText';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Arrow } from '../../../visuals/common/Arrow';
import { Seg } from '../../../visuals/common/Seg';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { barCurrents, coilCurrent, density, type CommutationKind } from './commutation.math';

const KINDS: { value: CommutationKind; label: string; text: string }[] = [
  { value: 'linear', label: '직선정류', text: '**직선정류**: 전류가 고르게 바뀐다. 두 정류자편의 전류밀도가 늘 같아 불꽃이 없다.' },
  { value: 'under', label: '부족정류', text: '**부족정류**: 전류가 늦게 바뀌다가 끝에 몰린다. 먼저 떠나는 편에 전류가 남아 브러시의 **뒤쪽 끝**에서 불꽃이 난다.' },
  { value: 'over', label: '과정류', text: '**과정류**: 전류가 처음에 너무 빨리 바뀐다. 새로 들어오는 편에 전류가 몰려 브러시의 **앞쪽 끝**에서 불꽃이 난다.' },
  { value: 'sine', label: '정현파정류', text: '**정현파정류**: 처음과 끝이 완만하다. 편이 닿기 시작할 때와 떨어질 때의 전류가 작아 불꽃이 거의 없다.' },
];
const W = 92; // 정류자편과 브러시의 폭
const BX = 180 - W / 2;
const [BAR_Y, BAR_H, COIL_Y] = [86, 26, 50];
const PLOT = makeScale({ x0: 36, x1: 344, y0: 24, y1: 124 }, [0, 1], [-1.15, 1.15]);

function Run({ clock, kind }: { clock: Clock; kind: CommutationKind }) {
  useTime(clock);
  const id = useId();
  const u = clock.phase;
  const i = coilCurrent(u, kind);
  const { lead } = barCurrents(u, kind);
  const d = density(u, kind);
  // 떠나는 편의 왼쪽 가장자리. u = 0 이면 브러시를 다 덮고, 오른쪽으로 옮겨 간다
  const edge = BX + W * u;
  const bars = [-2, -1, 0, 1].map((k) => edge + k * W);
  /** 편 k 와 k+1 의 가운데를 잇는 코일. 브러시의 왼쪽에서는 오른쪽으로, 오른쪽에서는 왼쪽으로 흐른다 */
  const coils = [-2, -1, 0].map((k) => ({ k, x: edge + (k + 0.5) * W, i: k === -2 ? 1 : k === -1 ? i : -1 }));
  const shade = (v: number) => Math.min(0.95, 0.42 * v);
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 172" role="img" aria-label="브러시 위를 지나는 정류자편과 그 사이의 코일, 코일의 전류">
        <clipPath id={id}><rect x={2} y={24} width={356} height={92} /></clipPath>
        <g clipPath={`url(#${id})`}>
        {coils.map(({ k, x, i: c }) => {
          const mid = k === -1;
          const color = mid ? 'var(--ph-a)' : 'var(--m-copper)';
          return (
            <g key={k}>
              <path d={`M${x} ${BAR_Y}V${COIL_Y + 10}Q${x} ${COIL_Y} ${x + 10} ${COIL_Y}H${x + W - 10}Q${x + W} ${COIL_Y} ${x + W} ${COIL_Y + 10}V${BAR_Y}`} fill="none" stroke={color} strokeWidth={mid ? 4 : 2.6} />
              {Math.abs(c) > 0.03 && <Arrow x1={x + W / 2 - 26 * c} y1={COIL_Y - 13} x2={x + W / 2 + 26 * c} y2={COIL_Y - 13} color="var(--flow)" width={3} head={9} />}
            </g>
          );
        })}
        {bars.map((x, k) => <rect key={k} x={x + 1.5} y={BAR_Y} width={W - 3} height={BAR_H} fill="var(--m-copper)" stroke="var(--surface)" />)}
        </g>
        <rect x={BX} y={BAR_Y + BAR_H + 2} width={W} height={34} fill="none" stroke="var(--text)" strokeWidth={1.6} />
        {u > 0.004 && <rect x={BX} y={BAR_Y + BAR_H + 3} width={W * u} height={32} fill="var(--flow)" opacity={shade(d.tail)} />}
        {u < 0.996 && <rect x={edge} y={BAR_Y + BAR_H + 3} width={W * (1 - u)} height={32} fill="var(--flow)" opacity={shade(d.lead)} />}
        <text x={BX - 8} y={134} fontSize="12" textAnchor="end" fill="var(--muted)">앞쪽 끝</text>
        <text x={BX + W + 8} y={134} fontSize="12" fill="var(--muted)">뒤쪽 끝</text>
        <text x={180} y={166} fontSize="12" textAnchor="middle" fill="var(--text)">브러시(서 있다)</text>
        <Arrow x1={270} y1={162} x2={312} y2={162} color="var(--ph-c)" width={2.4} />
        <text x={350} y={152} fontSize="12" textAnchor="end" fill="var(--ph-c)">정류자가 가는 쪽</text>
        <text x={12} y={16} fontSize="12" fill="var(--ph-a)">단락된 코일(굵은 선)의 전류 i가 뒤집힌다</text>
      </svg>
      <svg className="viz-svg" viewBox="0 0 360 146" role="img" aria-label="정류하는 동안 코일 전류의 변화">
        <path d={`M36 24V124M36 ${PLOT.y(0)}H344`} fill="none" stroke="var(--line)" strokeWidth={1.3} />
        <text x={36} y={13} fontSize="12" fill="var(--muted)">코일의 전류 i</text>
        {[1, -1].map((v) => <text key={v} x={31} y={PLOT.y(v) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">{v > 0 ? '+I' : '−I'}<tspan dy="0.28em" fontSize="0.75em">c</tspan></text>)}
        {KINDS.map((k) => <path key={k.value} d={PLOT.path((v) => coilCurrent(v, k.value))} fill="none" stroke={k.value === kind ? 'var(--ph-a)' : 'var(--muted)'} strokeWidth={k.value === kind ? 2.8 : 1.1} opacity={k.value === kind ? 1 : 0.55} />)}
        <line x1={PLOT.x(u)} y1={24} x2={PLOT.x(u)} y2={124} stroke="var(--text)" strokeDasharray="3 3" />
        <circle cx={PLOT.x(u)} cy={PLOT.y(i)} r={5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
        <text x={36} y={141} fontSize="12" fill="var(--muted)">단락 시작</text>
        <text x={344} y={141} fontSize="12" textAnchor="end" fill="var(--muted)">단락 끝</text>
      </svg>
      <p className="legend-row"><span>떠나는 편의 전류<output>{lead.toFixed(1)} I<sub>c</sub></output></span><span>들어오는 편의 전류<output>{(2 - Number(lead.toFixed(1))).toFixed(1)} I<sub>c</sub></output></span></p>
    </>
  );
}

/** 단락되는 짧은 동안 코일의 전류가 어떤 길로 뒤집히느냐가 불꽃이 어디서 나는지를 정한다 */
export default function CommutationRun() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(6, host);
  const [kind, setKind] = useState<CommutationKind>('linear');
  return (
    <FigFrame title="정류하는 동안의 코일 전류" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="정류곡선" options={KINDS.map(({ value, label }) => ({ value, label }))} value={kind} onChange={setKind} />
          <Run clock={clock} kind={kind} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="정류주기에서 지난 몫" />
          <p className="fig-note"><RichText text={KINDS.find((k) => k.value === kind)!.text} /> 정류자편은 오른쪽으로 움직이고, 브러시 속의 색이 짙을수록 전류밀도가 크다.</p>
        </div>
      )}
    </FigFrame>
  );
}
