import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { SPACING, cornerFree, cornerPlaces, corners, evenPlaces, onPerimeter, type Level } from './lps.math';

const LEVELS = [{ value: 2, label: 'Ⅰ·Ⅱ 등급' }, { value: 3, label: 'Ⅲ 등급' }, { value: 4, label: 'Ⅳ 등급' }] as const;
const WAYS = [{ value: 'even', label: '둘레 등분' }, { value: 'corner', label: '모서리부터' }] as const;
type Way = (typeof WAYS)[number]['value'];

/** 인하도선은 둘레를 따라 최대 간격 이하로 두고, 모서리를 비우려면 가까운 인하도선이 있어야 한다는 것을 알게 된다 */
export default function DownLead() {
  const [w, setW] = useState(36);
  const [d, setD] = useState(20);
  const [level, setLevel] = useState<Level>(4);
  const [way, setWay] = useState<Way>('even');
  const p = 2 * (w + d);
  const places = way === 'corner' ? cornerPlaces(w, d, level) : evenPlaces(w, d, level, p / (2 * Math.max(2, Math.ceil(p / SPACING[level]))));
  const k = Math.min(300 / w, 150 / d);
  const at = (s: number) => { const [x, z] = onPerimeter(s, w, d); return [180 + x * k, 106 + z * k] as const; };
  const bare = corners(w, d).filter((c) => !places.some((q) => Math.abs(q - c) < 1e-6));
  const bad = bare.filter((c) => !cornerFree(places, c, p, level));
  return (
    <FigFrame title="인하도선을 둘레에 놓기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 212" role="img" aria-label="건물을 위에서 본 둘레에 인하도선을 놓은 그림">
            <text x={8} y={14} fontSize="11" fill="var(--muted)">{`위에서 본 건물 ${w} m × ${d} m`}</text>
            <rect x={180 - (w * k) / 2} y={106 - (d * k) / 2} width={w * k} height={d * k} fill="none" stroke="var(--text)" strokeWidth={1.6} />
            {places.map((s) => <circle key={s} cx={at(s)[0]} cy={at(s)[1]} r={5} fill="var(--m-copper)" />)}
            {bare.map((c) => {
              const no = bad.includes(c);
              return <rect key={c} x={at(c)[0] - 4} y={at(c)[1] - 4} width={8} height={8} fill="var(--bg)" stroke={no ? 'var(--bad)' : 'var(--accent)'} strokeWidth={2.2} />;
            })}
            <circle cx={60} cy={200} r={5} fill="var(--m-copper)" />
            <text x={70} y={204} fontSize="12">인하도선</text>
            <rect x={146} y={196} width={8} height={8} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
            <text x={160} y={204} fontSize="12">비워도 됨</text>
            <rect x={246} y={196} width={8} height={8} fill="none" stroke="var(--bad)" strokeWidth={2.2} />
            <text x={260} y={204} fontSize="12">비우면 안 됨</text>
          </svg>
          <Seg label="등급" options={LEVELS} value={level as 2 | 3 | 4} onChange={setLevel} />
          <Seg label="놓는 법" options={WAYS} value={way} onChange={setWay} />
          <Slider label="가로" min={10} max={60} step={2} value={w} onChange={setW} format={(v) => `${v} m`} />
          <Slider label="세로" min={10} max={40} step={2} value={d} onChange={setD} format={(v) => `${v} m`} />
          <p className="fig-note" style={{ minHeight: '3.4em' }}>
            {`둘레 ${p} m, 최대 간격 ${SPACING[level]} m: ${places.length}가닥. `}
            {bad.length ? `비어 있는 모서리 ${bad.length}곳에는 인하도선을 두어야 한다.` : bare.length ? '비어 있는 모서리는 조건을 채운다.' : '모서리마다 두었다.'}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
