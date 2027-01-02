import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { areas, limit, load, rad, start, swing } from './swing.math';

const x = (a: number) => 30 + 300 * a / Math.PI;
const y = (p: number) => 238 - p * 132;
const arc = (a: number, b: number) => Array.from({ length: 121 }, (_, i) => {
  const v = a + (b - a) * i / 120;
  return (i ? 'L' : 'M') + x(v) + ' ' + y(Math.sin(v));
}).join('');

/** 제거가 늦어지면 가속 면적은 커지고 감속할 여지는 준다. */
export default function EqualArea() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  useTime(clock);
  const [tc, set] = useState(0.2);
  const { clear, a, b } = areas(tc);
  const t = clock.phase * 2;
  const { angle, lost, speed } = swing(t, tc);
  const dx = 32 * Math.cos(angle), dy = -32 * Math.sin(angle);
  return <FigFrame host={host} title="회전자가 되돌아올 수 있을까">
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 268" role="img" aria-label="동기속도로 보는 회전자 위치와 전력각 곡선 위의 현재 출력">
        <circle cx="58" cy="47" r="35" stroke="var(--line)" fill="none"/>
        <path d="M58 47 H105" stroke="var(--muted)" strokeDasharray="3 3"/>
        <line x1={58-dx} y1={47-dy} x2={58+dx} y2={47+dy} stroke="var(--accent)" strokeWidth="5"/>
        <circle cx={58+dx} cy={47+dy} r="6" fill="var(--accent)"/>
        <g fontSize="14">
          <text x="119" y="26" fill="var(--accent)">회전자 δ {Math.round(angle/rad)}°</text>
          <text x="119" y="49" fill="var(--text)">{lost ? '탈조 · 표시 멈춤' : t < tc ? '고장 중' : speed < 0 ? '복구 뒤 · 뒤처지는 중' : '복구 뒤 · 앞서는 중'}</text>
          <text x="119" y="74" fill="var(--ph-a)">가속 {a.toFixed(2)}</text>
          <text x="217" y="74" fill="var(--ph-c)">감속 가능 {b.toFixed(2)}</text>
        </g>
        <path d="M30 104 V238 H330" stroke="var(--muted)" fill="none"/>
        <rect x={x(start)} y={y(load)} width={x(clear)-x(start)} height={y(0)-y(load)} fill="var(--ph-a)" opacity=".48"/>
        <path d={arc(clear,limit)+'L'+x(clear)+' '+y(load)+'Z'} fill="var(--ph-c)" opacity=".48"/>
        <path d={arc(0, Math.PI)} stroke="var(--accent)" strokeWidth="2.5" fill="none"/>
        <path d="M30 172 H330" stroke="var(--text)" strokeDasharray="5 3"/>
        <line x1={x(clear)} x2={x(clear)} y1={y(Math.sin(clear))} y2="238" stroke="var(--muted)"/>
        <circle cx={x(angle)} cy={y(t<tc ? 0 : Math.sin(angle))} r="5" fill="var(--text)"/>
        <g fontSize="13" fill="var(--text)" textAnchor="middle">
          <text x="18" y="110">1</text><text x="15" y="176">0.5</text>
          {[0,30,90,150,180].map(d=><text key={d} x={x(d*rad)} y="258">{d}°</text>)}
        </g>
      </svg>
      <TimeBar clock={clock} label="고장 뒤" format={q=>(q*2).toFixed(2)+' s'}/>
      <Seg label="고장 제거" options={[0.2,0.4].map(value=>({value,label:value+'초에 제거'}))} value={tc} onChange={set}/>
      <p className="fig-note">오른쪽 점선이 각의 기준이다. 아래 점은 출력, 수평 점선은 입력이다. 면적은 선택한 제거 시점의 비교값이다. 50 Hz, 관성정수 5초인 예를 느리게 보인다. 탈조 때는 180°에서 그림을 멈춘다.</p>
    </div>}
  </FigFrame>;
}
