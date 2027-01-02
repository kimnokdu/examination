import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { Contact, closes, type Mover } from './parts/contact';
import { MOMENTS, moved } from './relay.math';

const ROWS: { mover: Mover; name: string; note: string }[] = [
  { mover: 'push', name: '누름버튼', note: '자동복귀' },
  { mover: 'relay', name: '릴레이', note: '보조접점' },
  { mover: 'on', name: '한시동작', note: '순시복귀' },
  { mover: 'off', name: '한시복귀', note: '순시동작' },
];
const SAY = [
  '도면에는 이 모습을 그린다. 날이 떨어져 있으면 a, 받침에 닿아 있으면 b다.',
  '버튼을 누르고 코일에 전류를 넣은 직후다. 한시동작 접점만 아직 그대로다.',
  '계속 켜 두어 설정 시간이 지났다. 네 줄이 모두 움직였다.',
  '버튼과 코일을 모두 끈 직후다. 한시복귀 접점만 아직 돌아오지 않았다.',
];

/** 같은 a와 b라도 무엇이 날을 움직이느냐에 따라 덧붙는 표시가 다르고, 한시 접점은 한쪽에서만 늦는다. */
export default function RelaySymbols() {
  const [i, setI] = useState(0);
  const on = moved(MOMENTS[i]);
  return <FigFrame title="도면에 그리는 접점 기호">{() => <div className="fig-body">
    <svg className="viz-svg" viewBox="0 0 360 272" role="img" aria-label="누름버튼, 릴레이, 한시동작, 한시복귀 접점의 a와 b 기호" fontSize={14} fill="var(--text)">
      <text x={160} y={16} textAnchor="middle">a접점</text><text x={282} y={16} textAnchor="middle">b접점</text>
      {ROWS.map(({ mover, name, note }, r) => {
        const y = 60 + 62 * r;
        return <g key={mover}>
          <text x={6} y={y - 3}>{name}</text><text x={6} y={y + 15} fontSize={12} fill="var(--muted)">{note}</text>
          {(['a', 'b'] as const).map((kind, k) => {
            const x = 160 + 122 * k, shut = closes(kind, on[mover]);
            const color = shut ? 'var(--accent)' : 'var(--text)';
            return <g key={kind}>
              <path d={`M${x - 38} ${y}H${x - 18}M${x + 18} ${y}H${x + 34}`} stroke={color} strokeWidth={2} />
              <Contact x={x} y={y} kind={kind} moved={on[mover]} mover={mover} color={color} />
              <text x={x + 42} y={y + 25} fontSize={12} textAnchor="middle" fill={color}>{shut ? '닫힘' : '열림'}</text>
            </g>;
          })}
        </g>;
      })}
    </svg>
    <Seg label="때" options={['평상시', '켠 직후', '지연 뒤', '끈 직후'].map((label, value) => ({ value, label }))} value={i} onChange={setI} />
    <p className="fig-note">{SAY[i]}</p>
  </div>}</FigFrame>;
}
