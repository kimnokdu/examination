import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { Txt } from '../../../visuals/common/symbols';
import { FigFrame } from '../../FigFrame';
import { X_LEAK, X_PLAIN, atLoad, volt } from './special.math';

const s = makeScale({ x0: 36, x1: 340, y0: 24, y1: 134 }, [0, 200], [0, 110]);
const WIDE = 15;

/** 누설자속의 길을 일부러 내면 전류가 늘 때 전압이 뚝 떨어져 단락해도 전류가 크게 늘지 않는다 */
export default function Leakage() {
  const [r, setR] = useState(60);
  const a = atLoad(r / 100, X_LEAK);
  const b = atLoad(r / 100, X_PLAIN);
  const [i, v] = [Math.round(a.i * 100), Math.round(a.v * 100)];
  return (
    <FigFrame title="누설변압기의 전압과 전류">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 134" role="img" aria-label="1차와 2차 다리 사이에 공극이 있는 누설 다리를 둔 철심과 자속의 길">
            <path d="M90 10H270V124H90ZM120 36V98H165V36ZM195 36V98H240V36Z" fill="var(--m-steel)" fillOpacity={0.35} fillRule="evenodd" stroke="var(--muted)" />
            <rect x={164} y={61} width={32} height={12} fill="var(--surface)" stroke="var(--muted)" />
            <path d="M105 23V111" fill="none" stroke="var(--ph-b)" strokeWidth={WIDE} opacity={0.55} />
            {a.v > 0.01 && <path d="M180 23H255V111H180" fill="none" stroke="var(--ph-b)" strokeWidth={WIDE * a.v} opacity={0.55} />}
            <path d="M105 23H180M105 111H180" fill="none" stroke="var(--ph-b)" strokeWidth={WIDE} opacity={0.55} />
            <path d="M180 23V111" fill="none" stroke="var(--ph-a)" strokeWidth={WIDE * a.drop} opacity={0.7} />
            {[50, 64, 78].map((y) => <path key={y} d={`M84 ${y}H126M234 ${y}H276`} stroke="var(--m-copper)" strokeWidth={4} strokeLinecap="round" />)}
            <Txt x={78} y={68} anchor="end">1차 권선</Txt><Txt x={282} y={68} anchor="start">2차 권선</Txt>
            <Txt x={142} y={82} color="var(--ph-a)">누설</Txt>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 168" role="img" aria-label="2차 전류에 따른 2차 전압의 곡선과 지금의 동작점">
            <Axes s={s} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 50, 100]} xLabel="2차 전류 [정격의 %]" yLabel="2차 전압 [무부하의 %]" />
            <path d={s.path((x) => 100 * volt(x / 100, X_PLAIN))} fill="none" stroke="var(--muted)" strokeWidth={2.2} strokeDasharray="6 4" />
            <path d={s.path((x) => 100 * volt(x / 100, X_LEAK), 0, 125, 500)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            <circle cx={s.x(a.i * 100)} cy={s.y(a.v * 100)} r={5.5} fill="var(--accent)" />
            <Txt x={250} y={50} color="var(--muted)">보통의 변압기</Txt>
            <Txt x={246} y={110} anchor="start" color="var(--accent)">누설변압기</Txt>
          </svg>
          <div className="fig-body">
            <Slider label="부하저항" min={0} max={150} step={10} value={r} onChange={setR} format={(x) => `${x}%`} />
            <p className="fig-note" aria-live="polite">누설변압기: 전류 <strong>{i}%</strong>, 전압 {v}%.{r === 0 ? ' 2차를 단락한 상태다.' : ''} 같은 부하를 보통의 변압기에 걸면 전류가 {num(b.i * 100)}%다.</p>
            <p className="fig-note">띠의 폭이 자속의 크기다. 누설자속과 2차의 자속은 때가 90° 어긋나 폭을 그대로 더하지 않는다. 부하저항 100%는 무부하 전압을 정격전류로 나눈 값이다. 리액턴스는 80%와 5%로 잡은 예시이고 저항은 뺐다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}
const num = (v: number) => Math.round(v).toLocaleString('en-US');
