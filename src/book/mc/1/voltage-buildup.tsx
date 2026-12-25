import { useId, useMemo, useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { Guide, useGuided } from '../../Guide';
import { buildup, criticalResistance, openEmf, RESIDUAL, SLOPE } from './dc-generator.math';

interface P { r: number; speed: number; reversed: boolean }
const STEPS: { title: string; text: string; p: P }[] = [
  { title: '잔류자기에서 스스로 오른다', p: { r: 50, speed: 1, reversed: false }, text: '남은 자기가 낸 5 V가 계자에 작은 전류를 흘린다. 자속이 늘어 전압이 오르고, 계자전류도 다시 는다. 곡선이 직선보다 위에 있는 동안 계속 오르다가 **두 선이 만나는 곳에서 멈춘다.**' },
  { title: '계자저항을 키운다', p: { r: 80, speed: 1, reversed: false }, text: '저항을 80 Ω으로 키우면 직선이 가팔라져 더 낮은 곳에서 만난다. 계자저항을 조절해 **무부하 전압을 고르는** 원리다.' },
  { title: '임계저항을 넘으면', p: { r: 130, speed: 1, reversed: false }, text: '직선이 곡선의 곧은 부분보다 가파르면 낮은 곳에서 바로 만난다. 이 경계인 100 Ω이 **임계저항**이다. 전압은 20 V 남짓에 머문다.' },
  { title: '느리게 돌려도 서지 않는다', p: { r: 80, speed: 0.6, reversed: false }, text: '회전수를 60%로 낮추면 곡선도 60%로 내려간다. 임계저항도 60 Ω으로 줄어, 앞에서 쓸 수 있던 80 Ω으로도 전압이 서지 않는다.' },
  { title: '계자를 거꾸로 이으면', p: { r: 50, speed: 1, reversed: true }, text: '계자전류가 **잔류자기를 지우는 쪽**으로 흐른다. 전압은 처음의 5 V보다도 낮아진다. 회전 방향을 바꾸었을 때도 똑같다.' },
];
const BOX = { x0: 40, x1: 344, y0: 24, y1: 186 };
const WIDE = makeScale(BOX, [0, 3], [0, 130]);
/** 거꾸로 이은 때는 5 V 아래에서 일이 끝나므로 원점 가까이를 크게 본다 */
const NEAR = makeScale(BOX, [0, 0.1], [0, 8]);

function Plot({ clock, p }: { clock: Clock; p: P }) {
  useTime(clock);
  const id = useId();
  const S = p.reversed ? NEAR : WIDE;
  const road = useMemo(() => buildup(p.r, p.speed, p.reversed), [p]);
  const now = road[Math.min(road.length - 1, Math.round(clock.phase * 400))];
  const emf = (i: number) => (p.reversed ? openEmf(-i, p.speed) : openEmf(i, p.speed));
  const line = p.r * now.i;
  const x = S.x(now.i);
  return (
    <>
      <p className="legend-row"><span><i style={{ background: 'var(--ph-a)' }} />무부하 포화곡선</span><span><i style={{ background: 'var(--accent)' }} />계자저항선</span><span><i style={{ background: 'var(--ph-b)' }} />전압을 올리는 여유</span></p>
      <svg className="viz-svg" viewBox="0 0 360 222" role="img" aria-label="무부하 포화곡선과 계자저항선, 그 사이를 따라 올라가는 전압">
        <Axes s={S} xTicks={p.reversed ? [0, 0.05, 0.1] : [0, 1, 2, 3]} yTicks={p.reversed ? [0, 5] : [0, 50, 100]} xLabel="계자전류 I_f [A]" yLabel="전압 [V]" />
        <clipPath id={id}><rect x={40} y={24} width={304} height={162} /></clipPath>
        <g clipPath={`url(#${id})`} fill="none">
          <path d={S.path((i) => (criticalResistance(p.speed) * i))} stroke="var(--muted)" strokeDasharray="4 4" strokeWidth={1.3} />
          <path d={S.path((i) => p.r * i)} stroke="var(--accent)" strokeWidth={2} />
          <path d={S.path(emf, 0, p.reversed ? RESIDUAL / SLOPE : 3)} stroke="var(--ph-a)" strokeWidth={2.4} />
          <line x1={x} y1={S.y(now.e)} x2={x} y2={S.y(line)} stroke="var(--ph-b)" strokeWidth={5} />
        </g>
        <circle cx={x} cy={S.y(now.e)} r={5} fill="var(--ph-a)" stroke="var(--surface)" strokeWidth={1.5} />
      </svg>
      <p className="fig-note">지금 전압은 {now.e.toFixed(now.e < 10 ? 1 : 0)} V, 계자전류는 {now.i.toFixed(2)} A다. 가는 점선은 임계저항 {Math.round(criticalResistance(p.speed))} Ω의 선이다.{p.reversed && ' 원점 가까이를 크게 본 그림이다.'}</p>
    </>
  );
}

/** 포화곡선이 계자저항선보다 위에 있는 동안만 전압이 스스로 자란다 */
export default function VoltageBuildup() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(8, host);
  const { p, change, guide } = useGuided(STEPS);
  return (
    <FigFrame title="분권발전기의 전압 확립" host={host}>
      {() => (
        <div className="fig-body">
          <Plot clock={clock} p={p} />
          <TimeBar clock={clock} format={(q) => `${Math.round(q * 100)}%`} label="지난 시간" />
          <Guide {...guide} />
          <details className="fig-more">
            <summary>직접 바꿔 보기</summary>
            <Slider label="계자저항" min={40} max={150} step={10} value={p.r} onChange={(r) => change({ r })} format={(v) => `${v} Ω`} />
            <Seg label="회전수" options={[{ value: 0.6, label: '회전수 60%' }, { value: 1, label: '회전수 100%' }]} value={p.speed} onChange={(speed) => change({ speed })} />
          </details>
        </div>
      )}
    </FigFrame>
  );
}
