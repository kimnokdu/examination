import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { improved, outline } from './cycle.math';
import { SAT } from './steam.data';

const s = makeScale({ x0: 34, x1: 348, y0: 18, y1: 162 }, [0, 9.4], [0, 640]);
type Pt = readonly [number, number];
const line = (pts: readonly Pt[]) => pts.map(([a, t], i) => `${i ? 'L' : 'M'}${s.x(a).toFixed(1)} ${s.y(t).toFixed(1)}`).join(' ');
const DOME = line([...SAT.map(([T, f]): Pt => [f, T]), ...[...SAT].reverse().map(([T, , g]): Pt => [g, T])]);
const BASE = line(outline(10, 500, 5));
type Which = 'p' | 'T' | 'pc';
const BASE_AT = { p: 10, T: 500, pc: 5 } as const;
const VALUES = { p: [5, 10, 15], T: [400, 500, 600], pc: [5, 20, 100] } as const;
const UNIT: Record<Which, string> = { p: 'MPa', T: '℃', pc: 'kPa' };

/** 증기의 압력과 온도를 올리고 복수기의 압력을 낮추면 효율이 오르지만, 압력을 올리거나 복수기 압력을 낮추면 터빈 끝이 더 젖는다 */
export default function CycleImprove() {
  const [which, setWhich] = useState<Which>('p');
  const [value, setValue] = useState<number>(10);
  const at = { ...BASE_AT, [which]: value } as { p: 5 | 10 | 15; T: 400 | 500 | 600; pc: 5 | 20 | 100 };
  const { p, T: t, pc } = at;
  const now = improved(p, t, pc);
  const base = improved(10, 500, 5);
  const diff = (now.eta - base.eta) * 100;
  // 바꿀 것을 새로 고르면 나머지는 점선의 조건으로 돌아간다
  const pick = (w: Which) => { setWhich(w); setValue(BASE_AT[w]); };
  return (
    <FigFrame title="무엇을 바꾸면 효율이 오를까">
      {() => (
        <div className="fig-body">
          <div className="fig-row"><span>바꿀 것</span><Seg label="바꿀 것" options={[{ value: 'p', label: '압력' }, { value: 'T', label: '온도' }, { value: 'pc', label: '진공' }]} value={which} onChange={pick} /></div>
          <div className="fig-row"><span>{which === 'p' ? '보일러' : which === 'T' ? '증기' : '복수기'} [{UNIT[which]}]</span><Seg label="값" options={VALUES[which].map((v) => ({ value: v as number, label: `${v}` }))} value={value} onChange={setValue} /></div>
          <svg className="viz-svg" viewBox="0 0 360 196" role="img" aria-label={`열효율 ${(now.eta * 100).toFixed(1)} 퍼센트`}>
            <path d="M34 18 V162 H348" fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            {[100, 300, 500].map((v) => <text key={v} x={29} y={s.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v}</text>)}
            {[0, 2, 4, 6, 8].map((v) => <text key={v} x={s.x(v)} y={177} fontSize="11" textAnchor="middle" fill="var(--muted)">{v}</text>)}
            <text x={6} y={12} fontSize="12" fill="var(--muted)">온도 T [℃]</text>
            <text x={348} y={193} fontSize="12" textAnchor="end" fill="var(--muted)">엔트로피 s [kJ/(kg·K)]</text>
            <path d={DOME} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 3" />
            <path d={line(outline(p, t, pc))} fill="var(--ph-c)" fillOpacity={0.18} stroke="var(--ph-c)" strokeWidth={2.4} />
            <path d={BASE} fill="none" stroke="var(--text)" strokeWidth={1.2} strokeDasharray="5 4" />
            <text x={40} y={34} fontSize="12">점선: 10 MPa, 500 ℃, 5 kPa</text>
          </svg>
          <p className="legend-row">
            <span>열효율 <output>{(now.eta * 100).toFixed(1)} %</output></span>
            <span>터빈 출구 습분 <output>{(100 - now.x * 100).toFixed(1)} %</output></span>
          </p>
          <p className="fig-note">
            {Math.abs(diff) < 0.05 ? '점선과 같은 조건이다. 색칠한 넓이가 증기 1 kg이 하는 알짜 일이다.' : `점선의 조건보다 효율이 ${Math.abs(diff).toFixed(1)} %p ${diff > 0 ? '높다' : '낮다'}. 복수 온도는 ${now.Tc.toFixed(0)} ℃다. 색칠한 넓이가 1 kg의 알짜 일이다.`}
          </p>
        </div>
      )}
    </FigFrame>
  );
}
