import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { along, ARRIVE, BIRTHS, CORE, moment, neutrons, nuclei, population, SPLIT, targets, travelled } from './reactor.math';

/** 우라늄 235의 핵. open 이 0보다 크면 둘로 갈라져 벌어진다 */
function Nucleus({ at: [x, y], open }: { at: [number, number]; open: number }) {
  if (open <= 0) return <circle cx={x} cy={y} r={7} fill="var(--ph-a)" />;
  const d = 4 + 5 * Math.min(1, open);
  return (
    <g fill="var(--ph-a)" fillOpacity={0.6}>
      <circle cx={x - d * 0.5} cy={y - d * 0.6} r={4.6} />
      <circle cx={x + d * 0.5} cy={y + d * 0.6} r={4.6} />
    </g>
  );
}

function Generations({ clock, k }: { clock: Clock; k: number }) {
  useTime(clock);
  const { u, bars } = moment(clock.phase);
  const list = neutrons(k);
  const lost = list.filter((n) => n.fate === '흡수').length;
  const again = list.filter((n) => n.fate === '분열').length;
  return (
    <svg
      className="viz-svg"
      viewBox="0 0 360 290"
      role="img"
      aria-label={`핵 다섯 개에서 나온 중성자 열두 개 가운데 ${again}개가 다시 핵을 가르고 ${lost}개가 흡수되고 두 개가 샌다. 아래는 세대별 중성자 수의 막대`}
    >
      <rect x={CORE.x0} y={CORE.y0} width={CORE.x1 - CORE.x0} height={CORE.y1 - CORE.y0} rx={10} fill="var(--ph-b)" fillOpacity={0.07} stroke="var(--ph-b)" strokeWidth={1.5} />
      <text x={12} y={15} fontSize={12} fill="var(--ph-b)">노심</text>
      {/* 지나온 길 */}
      {u > SPLIT &&
        list.map((n, i) => (
          <path
            key={i}
            d={'M' + [...n.path.slice(0, -1).filter((q) => q[0] < along(n.path, travelled(u))[0]), along(n.path, travelled(u))].map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L')}
            fill="none"
            stroke="var(--muted)"
            strokeWidth={0.8}
          />
        ))}
      {list.map((n, i) => n.fate === '흡수' && <rect key={i} x={n.path[2][0] - 4.5} y={n.path[2][1] - 4.5} width={9} height={9} fill="var(--ph-c)" />)}
      {nuclei.map((at, i) => <Nucleus key={i} at={at} open={(u - SPLIT) / 0.15} />)}
      {targets.map((at, i) => <Nucleus key={i} at={at} open={list.some((n) => n.target === i) ? (u - ARRIVE) / 0.15 : 0} />)}
      {u < SPLIT
        ? nuclei.map(([x, y], i) => <circle key={i} cx={18 + ((x - 18) * u) / SPLIT} cy={y} r={3} fill="var(--text)" />)
        : list.map((n, i) => {
            if (n.target !== undefined && u > ARRIVE) return null;
            const [x, y] = along(n.path, travelled(u));
            return <circle key={i} cx={x} cy={y} r={3} fill="var(--text)" />;
          })}
      <text x={12} y={178} fontSize={13}>중성자 12개:</text>
      <text x={98} y={178} fontSize={13} fill="var(--ph-a)">핵을 가름 {again}</text>
      <text x={196} y={178} fontSize={13} fill="var(--ph-c)">흡수 {lost}</text>
      <text x={262} y={178} fontSize={13} fill="var(--ph-b)">누설 2</text>
      {Array.from({ length: 6 }, (_, i) => {
        const v = population(k, i);
        const x = 40 + i * 56;
        const color = i === bars - 1 ? 'var(--ph-a)' : 'var(--accent)';
        return (
          <g key={i}>
            {i < bars && (
              <>
                <rect x={x - 15} y={268 - 0.25 * v} width={30} height={0.25 * v} fill={color} rx={2} />
                <text x={x} y={262 - 0.25 * v} fill={color} fontSize={12} textAnchor="middle">{+v.toFixed(1)}</text>
              </>
            )}
            <text x={x} y={284} fill="var(--text)" fontSize={12} textAnchor="middle">{i}세대</text>
          </g>
        );
      })}
    </svg>
  );
}
/** 나온 중성자 가운데 다시 핵을 가르는 몫이 k 를 정하고, 그 비가 세대마다 거듭 곱해진다. */
export default function ChainGrowth() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(20, host);
  const [k, set] = useState(1);
  const again = Math.round(k * BIRTHS.length);
  return (
    <FigFrame title="한 세대의 중성자와 연쇄반응" host={host}>
      {() => (
        <div className="fig-body">
          <Seg
            label="유효증배계수"
            value={k}
            onChange={set}
            options={[0.8, 1, 1.2].map((value) => ({ value, label: 'k = ' + value }))}
          />
          <Generations clock={clock} k={k} />
          <TimeBar clock={clock} format={(q) => moment(q).bars - 1 + '세대'} />
          <p className="fig-note">
            왼쪽 핵 5개가 갈라진 뒤 오른쪽에서 {again}개가 갈라지므로 k = {again}/5 = {k}다. 큰 원은 우라늄 235의 핵, 작은 점은 중성자, 네모는 제어재처럼
            중성자를 흡수하는 물질이다. 길이 꺾인 곳은 감속재와 부딪친 자리다. 다음 세대도 핵 5개를 기준으로 다시 그리며, 몫은 세대마다 같다. 아래 막대는 처음을 100으로 본
            중성자 수다. 크기와 시간은 실제와 다르다.
          </p>
        </div>
      )}
    </FigFrame>
  );
}
