import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { POLE_ARC, poleAt, POLES, SPAN, winding } from './winding.math';

const L = 14;
const W = 332;

/** 편 하나에서 올라간 선은 두 슬롯을 거쳐 내려오고, 끝까지 따라가면 모든 편을 거쳐 처음으로 돌아온다. */
export default function WindingDiagram() {
  const [wave, setWave] = useState(false);
  const [n, setN] = useState(1);
  const { count, step, order } = winding(wave);
  const pitch = W / count;
  const x = (slot: number) => L + (slot + .5) * pitch;
  const now = order[n - 1];

  // 오른쪽 끝을 넘어간 선은 왼쪽 끝에서 한 번 더 그려 잇는다
  const coil = (i: number, color: string, width: number, opacity = 1) => [0, -W].map((dx) => {
    const a = x(i) - 3 + dx;
    const b = x(i + SPAN) + 3 + dx;
    const mid = (a + b) / 2;
    return (
      <g key={`${i},${dx}`} fill="none" stroke={color} strokeWidth={width} opacity={opacity} strokeLinejoin="round">
        <path d={`M${x(i) + dx} 192 L${a} 138 L${a} 109 M${a} 87 L${a} 58 L${mid} 38`} />
        <path d={`M${mid} 38 L${b} 58 L${b} 87 M${b} 109 L${b} 138 L${x(i + step) + dx} 192`} strokeDasharray="5 3" />
      </g>
    );
  });

  return (
    <FigFrame title="펼쳐 그린 4극 권선도">{() => <div className="fig-body">
      <Seg label="권선법" options={[{ value: false, label: '중권 16슬롯' }, { value: true, label: '파권 17슬롯' }]} value={wave} onChange={(w) => { setWave(w); setN(1); }} />
      <svg className="viz-svg" viewBox="0 0 360 218" role="img" aria-label="위에 자극, 가운데에 슬롯, 아래에 정류자편을 둔 권선도">
        <defs><clipPath id="winding-diagram-cut"><rect x={L} y={0} width={W} height={218} /></clipPath></defs>
        <g clipPath="url(#winding-diagram-cut)">
          {Array.from({ length: POLES + 1 }, (_, k) => {
            const half = POLE_ARC * count / POLES / 2;
            const color = k % 2 ? 'var(--pole-s)' : 'var(--pole-n)';
            const from = Math.max(L, x(poleAt(count, k) - half));
            const to = Math.min(L + W, x(poleAt(count, k) + half));
            return <g key={k} fill={color}>
              <rect x={from} y={4} width={to - from} height={134} opacity={.13} />
              <text x={(from + to) / 2} y={22} textAnchor="middle" fontSize={15} fontWeight={700}>{k % 2 ? 'S' : 'N'}</text>
            </g>;
          })}
          {order.slice(0, count).map((i) => coil(i, 'var(--muted)', 1, .35))}
          {order.slice(0, n - 1).map((i) => coil(i, 'var(--m-copper)', 1.8))}
          {coil(now, 'var(--accent)', 3)}
        </g>
        {Array.from({ length: count }, (_, i) => {
          const slot = i === now || i === (now + SPAN) % count;
          const bar = i === now || i === (now + step) % count;
          return <g key={i} fill="var(--text)">
            <rect x={x(i) - 8.5} y={88} width={17} height={20} rx={7} fill="var(--surface)" stroke={slot ? 'var(--accent)' : 'var(--muted)'} strokeWidth={slot ? 2.5 : 1} />
            <text x={x(i)} y={102.5} textAnchor="middle" fontSize={12} fontWeight={slot ? 700 : 400}>{i + 1}</text>
            <rect x={x(i) - 8.5} y={192} width={17} height={20} fill="var(--surface)" stroke={bar ? 'var(--accent)' : 'var(--muted)'} strokeWidth={bar ? 2.5 : 1} />
            <text x={x(i)} y={206.5} textAnchor="middle" fontSize={12} fontWeight={bar ? 700 : 400}>{i + 1}</text>
          </g>;
        })}
      </svg>
      <p className="legend-row"><span style={{ color: 'var(--accent)' }}>{n}번째 코일: {now + 1}편 → 슬롯 {now + 1} → 슬롯 {(now + SPAN) % count + 1} → {order[n] + 1}편</span></p>
      <Slider label="따라간 코일" min={1} max={count} step={1} value={n} onChange={setN} format={(v) => `${v}개`} />
      <p className="fig-note">둥근 칸은 슬롯, 아래 네모는 정류자편이다. 가장 굵은 선이 지금 따라가는 코일이다. 첫째 슬롯을 마주 보는 N극은 가른 자리에 걸려 양 끝에 나뉘어 보인다.</p>
    </div>}</FigFrame>
  );
}
