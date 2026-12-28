import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import type { Clock } from '../../../motion/clock';
import { useClock, useTime } from '../../../motion/useClock';
import { Stage } from '../../../stage/Stage';
import { Seg } from '../../../visuals/common/Seg';
import { makeScale } from '../../../visuals/common/plot';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import type { QuenchParams } from './arc-quench.scene';
import { at, extinction } from './arc.math';
import { PERIOD, SEP, TOP_CYCLES } from './quench.math';
import { ARC } from './switching.math';

const scene = () => import('./arc-quench.scene');
type Kind = QuenchParams['kind'];
const KINDS: { value: Kind; label: string }[] = [{ value: 'vacuum', label: '진공' }, { value: 'gas', label: '가스(SF₆)' }, { value: 'oil', label: '유입' }];
const HOW: Record<Kind, string> = {
  vacuum: '진공에는 아크를 이어 줄 기체가 거의 없다. 접점의 금속 증기가 사방으로 퍼져 차폐통에 붙으면 틈이 곧 절연을 되찾는다.',
  gas: '가동 접점과 함께 내려오는 실린더와 고정 피스톤 사이에서 SF₆가 눌려 노즐로 뿜어 나간다. 열을 빼앗고 전자를 붙잡아 절연을 빨리 되살린다.',
  oil: '아크의 열이 기름을 분해해 수소 기포가 생긴다. 열을 잘 나르는 수소가 아크를 식히고, 기름이 다시 틈을 메운다.',
};
const END = extinction(SEP);
const s = makeScale({ x0: 8, x1: 352, y0: 16, y1: 88 }, [0, TOP_CYCLES], [-2.1, 2.1]);

function Wave({ clock }: { clock: Clock }) {
  useTime(clock);
  const tau = clock.phase * TOP_CYCLES;
  const n = at(tau, SEP);
  return (
    <>
      <svg className="viz-svg" viewBox="0 0 360 108" role="img" aria-label="접점을 지나는 전류와 접점 사이의 전압">
        <rect x={s.x(SEP)} y={s.y(2.1)} width={s.x(END) - s.x(SEP)} height={s.y(-2.1) - s.y(2.1)} fill={ARC} opacity={0.25} />
        <line x1={s.x(0)} y1={s.y(0)} x2={s.x(TOP_CYCLES)} y2={s.y(0)} stroke="var(--line)" />
        <path d={s.path((t) => at(t, SEP).v, 0, TOP_CYCLES, 400)} fill="none" stroke="var(--text)" strokeWidth={1.4} strokeDasharray="5 3" />
        <path d={s.path((t) => at(t, SEP).i, 0, TOP_CYCLES, 400)} fill="none" stroke="var(--flow)" strokeWidth={2.6} />
        <line x1={s.x(tau)} y1={s.y(2.1)} x2={s.x(tau)} y2={s.y(-2.1)} stroke="var(--muted)" />
        <circle cx={s.x(tau)} cy={s.y(n.i)} r={3.6} fill="var(--flow)" />
        <Txt x={s.x(SEP) - 3} y={12} anchor="end">접점 벌어짐</Txt>
        <Txt x={s.x(END) + 3} y={12} anchor="start">전류 0, 꺼짐</Txt>
        <Txt x={s.x(TOP_CYCLES)} y={104} anchor="end" color="var(--muted)">2주기</Txt>
      </svg>
      <p className="legend-row">
        <span>접점 <output>{n.gap > 0 ? (n.gap < 1 ? '벌어지는 중' : '다 벌어짐') : '닫힘'}</output></span>
        <span>아크 <output>{n.arc ? '있음' : '없음'}</output></span>
      </p>
    </>
  );
}

/** 접점이 벌어져도 아크를 거쳐 전류가 흐르다가 전류 0점에서 꺼지고, 그 뒤에야 접점 사이에 전압이 걸린다 */
export default function ArcQuench() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(PERIOD, host);
  const [kind, setKind] = useState<Kind>('vacuum');
  const params = useMemo<QuenchParams>(() => ({ kind }), [kind]);
  return (
    <FigFrame title="세 차단기가 아크를 끄는 모습" host={host}>
      {(big) => (
        <>
          <Stage scene={scene} params={params} clock={clock} big={big} aspect={0.78} label="앞을 잘라 낸 소호실의 3D 그림. 위의 고정 접점과 아래의 가동 접점 사이에 아크가 생긴다" />
          <div className="fig-body">
            <Seg label="차단기의 종류" options={KINDS} value={kind} onChange={setKind} />
            <Wave clock={clock} />
            <p className="legend-row">
              <span><i style={{ background: 'var(--flow)' }} />전류</span>
              <span><i className="dash" style={{ background: 'var(--text)' }} />접점 사이 전압</span>
              <span><i style={{ background: ARC }} />아크</span>
            </p>
            <TimeBar clock={clock} format={(q) => `${(q * TOP_CYCLES).toFixed(1)}주기`} />
            <p className="fig-note" style={{ minHeight: '6.4em' }}>{HOW[kind]}</p>
            <p className="fig-note">접점의 틈은 크게, 시간은 아주 느리게 그렸다. 세 방식 모두 첫 전류 0점에서 꺼지게 두었다. 잘라 낸 앞쪽에서 볼 때 속이 잘 보인다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
